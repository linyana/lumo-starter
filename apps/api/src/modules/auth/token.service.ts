import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../../common/db/prisma.service.js';
import type { OrmSource } from '../../common/db/prisma.service.js';
import { ACCESS_TOKEN_TTL, REFRESH_TOKEN_TTL_DAYS } from '../../common/config/runtime/index.js';
import { AppException } from '../../common/errors/app.exception.js';

export type AccessClaims = {
	sub: string;
	wid: string;
};

export type RotatedSession = {
	userId: string;
	workspaceId: string;
	tokens: IssuedTokens;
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
		private readonly prisma: PrismaService,
	) {}

	refreshTtlMs(): number {
		return REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000;
	}

	async issue({
		userId,
		workspaceId,
	}: {
		userId: string;
		workspaceId: string;
	}): Promise<IssuedTokens> {
		const claims: AccessClaims = { sub: userId, wid: workspaceId };
		const accessToken = await this.signAccess(claims);
		const refresh = await this.createRefresh({ userId, workspaceId, writer: this.prisma });
		return { accessToken, refreshToken: refresh.refreshToken, refreshExpiresAt: refresh.expiresAt };
	}

	async rotate(rawToken: string): Promise<RotatedSession> {
		const existing = await this.prisma.orm.public.RefreshToken.whereUnique({
			tokenHash: hashToken(rawToken),
		}).first();

		if (!existing)
			throw new AppException({
				code: 'UNAUTHORIZED',
				message: 'Invalid session, please sign in again',
			});

		if (existing.revokedAt) {
			const successor = existing.replacedBy
				? await this.prisma.orm.public.RefreshToken.whereUnique({ id: existing.replacedBy })
						.select('revokedAt')
						.first()
				: null;

			const lostResponse =
				successor?.revokedAt === null &&
				Date.now() - existing.revokedAt.getTime() <= REUSE_GRACE_MS;

			if (!lostResponse) {
				await this.prisma.orm.public.RefreshToken.where({ userId: existing.userId })
					.where((token) => token.revokedAt.isNull())
					.updateAll({ revokedAt: new Date() });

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

		const membership = await this.prisma.orm.public.Membership.whereUnique({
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

		const claims: AccessClaims = { sub: existing.userId, wid: existing.workspaceId };

		const tokens = await this.prisma.transaction(async (tx) => {
			const created = await this.createRefresh({
				userId: existing.userId,
				workspaceId: existing.workspaceId,
				writer: tx,
			});

			await tx.orm.public.RefreshToken.whereUnique({ id: existing.id }).update({
				revokedAt: existing.revokedAt ?? new Date(),
				replacedBy: created.id,
			});

			const accessToken = await this.signAccess(claims);
			return {
				accessToken,
				refreshToken: created.refreshToken,
				refreshExpiresAt: created.expiresAt,
			};
		});

		return { userId: existing.userId, workspaceId: existing.workspaceId, tokens };
	}

	async revoke(rawToken: string): Promise<void> {
		await this.prisma.orm.public.RefreshToken.where({ tokenHash: hashToken(rawToken) })
			.where((token) => token.revokedAt.isNull())
			.updateAll({ revokedAt: new Date() });
	}

	private async signAccess(claims: AccessClaims): Promise<string> {
		return this.jwt.signAsync(claims, {
			secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
			expiresIn: ACCESS_TOKEN_TTL,
		});
	}

	private async createRefresh({
		userId,
		workspaceId,
		writer,
	}: {
		userId: string;
		workspaceId: string;
		writer: RefreshWriter;
	}): Promise<{ id: string; refreshToken: string; expiresAt: Date }> {
		const refreshToken = randomBytes(48).toString('base64url');
		const expiresAt = new Date(Date.now() + this.refreshTtlMs());
		const created = await writer.orm.public.RefreshToken.create({
			tokenHash: hashToken(refreshToken),
			userId,
			workspaceId,
			expiresAt,
		});
		return { id: created.id, refreshToken, expiresAt };
	}
}
