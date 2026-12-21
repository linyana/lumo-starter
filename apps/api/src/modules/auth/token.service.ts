import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';
import type { AccessClaims } from '../../common/auth/claims/index.js';
import { ACCESS_TOKEN_TTL, REFRESH_TOKEN_TTL_DAYS } from '../../common/config/runtime/index.js';
import { DbService } from '../../common/db/db.service.js';
import type { OrmSource } from '../../common/db/db.service.js';
import { AppException } from '../../common/errors/app.exception.js';
import { SessionsService } from '../sessions/sessions.service.js';

export type RotatedSession = {
	userId: string;
	workspaceId: string;
	sessionId: string | null;
	refreshTokenId: string;
	refreshToken: string;
	refreshExpiresAt: Date;
};

export type IssuedTokens = {
	accessToken: string;
	refreshToken: string;
	refreshExpiresAt: Date;
};

type RefreshWriter = OrmSource;

const hashToken = (token: string): string => createHash('sha256').update(token).digest('hex');

const REUSE_GRACE_MS = 30_000;

@Injectable()
export class TokenService {
	constructor(
		private readonly jwt: JwtService,
		private readonly config: ConfigService,
		private readonly db: DbService,
		private readonly sessions: SessionsService,
	) {}

	refreshTtlMs(): number {
		return REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000;
	}

	async issue({
		claims,
		sessionId,
	}: {
		claims: AccessClaims;
		sessionId: string;
	}): Promise<IssuedTokens> {
		const accessToken = await this.signAccess({ claims });
		const refresh = await this.createRefresh({
			userId: claims.sub,
			workspaceId: claims.wid,
			sessionId,
			writer: this.db,
		});

		return { accessToken, refreshToken: refresh.refreshToken, refreshExpiresAt: refresh.expiresAt };
	}

	/** Signs the access token for a grant the caller resolved: signing reads no database. */
	async signAccess({ claims }: { claims: AccessClaims }): Promise<string> {
		return this.jwt.signAsync(claims, {
			secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
			expiresIn: ACCESS_TOKEN_TTL,
		});
	}

	/** Rotates the refresh token; the access token that follows is signed by the caller, once the
	 * grant it carries has been read from the database. */
	async rotate(rawToken: string): Promise<RotatedSession> {
		const existing = await this.db.orm.public.RefreshToken.whereUnique({
			tokenHash: hashToken(rawToken),
		}).first();

		if (!existing)
			throw new AppException({
				code: 'UNAUTHORIZED',
				message: 'Invalid session, please sign in again',
			});

		if (existing.revokedAt) {
			const successor = existing.replacedBy
				? await this.db.orm.public.RefreshToken.whereUnique({ id: existing.replacedBy })
						.select('revokedAt')
						.first()
				: null;

			const lostResponse =
				successor?.revokedAt === null &&
				Date.now() - existing.revokedAt.getTime() <= REUSE_GRACE_MS;

			if (!lostResponse) {
				const at = new Date();
				await this.db.transaction(async (tx) => {
					await tx.orm.public.RefreshToken.where({ userId: existing.userId })
						.where((token) => token.revokedAt.isNull())
						.updateAll({ revokedAt: at });
					await this.sessions.revokeActiveForUser({
						client: tx,
						userId: existing.userId,
						at,
					});
				});

				throw new AppException({
					code: 'UNAUTHORIZED',
					message: 'That session was already used, so every session was ended',
				});
			}
		}

		if (existing.expiresAt.getTime() <= Date.now())
			throw new AppException({
				code: 'UNAUTHORIZED',
				message: 'Your session expired, please sign in again',
			});

		const membership = await this.db.orm.public.Membership.whereUnique({
			userId: existing.userId,
			workspaceId: existing.workspaceId,
		})
			.select('id')
			.first();

		if (!membership)
			throw new AppException({
				code: 'UNAUTHORIZED',
				message: 'You no longer have access to that workspace',
			});

		const rotated = await this.db.transaction(async (tx) => {
			const created = await this.createRefresh({
				userId: existing.userId,
				workspaceId: existing.workspaceId,
				sessionId: existing.sessionId,
				writer: tx,
			});

			await tx.orm.public.RefreshToken.whereUnique({ id: existing.id }).update({
				revokedAt: existing.revokedAt ?? new Date(),
				replacedBy: created.id,
			});

			if (existing.sessionId !== null) {
				await this.sessions.extend({
					client: tx,
					sessionId: existing.sessionId,
					expiresAt: created.expiresAt,
				});
			}

			return created;
		});

		return {
			userId: existing.userId,
			workspaceId: existing.workspaceId,
			sessionId: existing.sessionId,
			refreshTokenId: rotated.id,
			refreshToken: rotated.refreshToken,
			refreshExpiresAt: rotated.expiresAt,
		};
	}

	async bindSession({ tokenId, sessionId }: { tokenId: string; sessionId: string }): Promise<void> {
		await this.db.orm.public.RefreshToken.whereUnique({ id: tokenId }).update({ sessionId });
	}

	async revoke(rawToken: string): Promise<void> {
		const existing = await this.db.orm.public.RefreshToken.whereUnique({
			tokenHash: hashToken(rawToken),
		})
			.select('id', 'sessionId')
			.first();

		if (!existing) return;

		const at = new Date();
		await this.db.transaction(async (tx) => {
			await tx.orm.public.RefreshToken.where({ tokenHash: hashToken(rawToken) })
				.where((token) => token.revokedAt.isNull())
				.updateAll({ revokedAt: at });
			if (existing.sessionId !== null) {
				await this.sessions.close({ client: tx, sessionId: existing.sessionId, at });
			}
		});
	}

	private async createRefresh({
		userId,
		workspaceId,
		sessionId,
		writer,
	}: {
		userId: string;
		workspaceId: string;
		sessionId: string | null;
		writer: RefreshWriter;
	}): Promise<{ id: string; refreshToken: string; expiresAt: Date }> {
		const refreshToken = randomBytes(48).toString('base64url');
		const expiresAt = new Date(Date.now() + this.refreshTtlMs());
		const created = await writer.orm.public.RefreshToken.create({
			tokenHash: hashToken(refreshToken),
			userId,
			workspaceId,
			sessionId,
			expiresAt,
		});
		return { id: created.id, refreshToken, expiresAt };
	}
}
