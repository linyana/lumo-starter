import { Injectable } from '@nestjs/common';
import {
	DEFAULT_USER_AVATAR_STYLE,
	randomAvatarDescriptor,
	WORKSPACE_AVATAR_STYLES,
} from '@lumo/shared';
import type {
	AuthResult,
	FieldError,
	LoginInput,
	PatchProfileInput,
	RegisterInput,
	Session,
} from '@lumo/shared';
import argon2 from 'argon2';
import { claimsOf } from '../../common/auth/claims/index.js';
import { DbService } from '../../common/db/db.service.js';
import { required } from '../../common/db/required/index.js';
import { assertUserFieldFree } from '../../common/db/unique/index.js';
import { AppException } from '../../common/errors/app.exception.js';
import type { ResolvedPrincipal } from '../../common/types/index.js';
import { AuthorizationService } from '../authorization/authorization.service.js';
import { replaceAssignments, roleByKey } from '../roles/assignments/index.js';
import { toWireMember } from '../members/mapper/index.js';
import { toWireWorkspace, workspaceWireFields } from '../workspaces/mapper/index.js';
import { SessionsService } from '../sessions/sessions.service.js';
import type { ClientInfo } from './client/index.js';
import { TokenService, type IssuedTokens, type RotatedSession } from './token.service.js';

type AuthenticatedResult = AuthResult & { tokens: IssuedTokens };

@Injectable()
export class AuthService {
	constructor(
		private readonly db: DbService,
		private readonly tokens: TokenService,
		private readonly authorization: AuthorizationService,
		private readonly sessions: SessionsService,
	) {}

	async register({
		input,
		client,
	}: {
		input: RegisterInput;
		client: ClientInfo;
	}): Promise<AuthenticatedResult> {
		await assertUserFieldFree({ db: this.db, field: 'email', value: input.email });
		await assertUserFieldFree({ db: this.db, field: 'username', value: input.username });
		await this.assertWorkspaceSlugFree(input.workspaceSlug);

		const passwordHash = await argon2.hash(input.password);

		const created = await this.db.transaction(async (tx) => {
			const user = await tx.orm.public.User.create({
				email: input.email,
				username: input.username,
				passwordHash,
				avatar: randomAvatarDescriptor({ style: DEFAULT_USER_AVATAR_STYLE }),
			});

			const workspace = await tx.orm.public.Workspace.create({
				slug: input.workspaceSlug,
				name: input.workspaceSlug,
				avatar: randomAvatarDescriptor({ styles: WORKSPACE_AVATAR_STYLES }),
			});

			const membership = await tx.orm.public.Membership.create({
				userId: user.id,
				workspaceId: workspace.id,
			});

			const owner = await roleByKey({ client: tx, workspaceId: workspace.id, key: 'OWNER' });

			await replaceAssignments({
				client: tx,
				membershipId: membership.id,
				roleIds: [owner.id],
			});

			return { user, workspace };
		});

		return this.authenticate({
			userId: created.user.id,
			workspaceId: created.workspace.id,
			client,
		});
	}

	async login({
		input,
		client,
	}: {
		input: LoginInput;
		client: ClientInfo;
	}): Promise<AuthenticatedResult> {
		const row = await this.db.orm.public.User.whereUnique({ email: input.email }).first();

		if (!row)
			throw new AppException({ code: 'UNAUTHORIZED', message: 'Incorrect email or password' });

		const valid = await argon2.verify(row.passwordHash, input.password);
		if (!valid)
			throw new AppException({ code: 'UNAUTHORIZED', message: 'Incorrect email or password' });

		const membership = await this.db.orm.public.Membership.where({ userId: row.id })
			.orderBy((member) => member.createdAt.asc())
			.select('workspaceId')
			.first();

		if (!membership)
			throw new AppException({
				code: 'FORBIDDEN',
				message: 'You are not a member of any workspace',
			});

		return this.authenticate({ userId: row.id, workspaceId: membership.workspaceId, client });
	}

	async refresh({
		rawToken,
		client,
	}: {
		rawToken: string;
		client: ClientInfo;
	}): Promise<AuthenticatedResult> {
		const rotated = await this.tokens.rotate(rawToken);
		const principal = await this.principalOf({
			userId: rotated.userId,
			workspaceId: rotated.workspaceId,
		});
		const sessionId = await this.sessionIdOf({ rotated, client });

		const accessToken = await this.tokens.signAccess({
			claims: claimsOf({ principal, sessionId }),
		});
		const session = await this.sessionOf({ principal });

		return {
			...session,
			accessToken,
			tokens: {
				accessToken,
				refreshToken: rotated.refreshToken,
				refreshExpiresAt: rotated.refreshExpiresAt,
			},
		};
	}

	async switchWorkspace({
		userId,
		workspaceId,
		client,
	}: {
		userId: string;
		workspaceId: string;
		client: ClientInfo;
	}): Promise<AuthenticatedResult> {
		const membership = await this.db.orm.public.Membership.whereUnique({
			userId,
			workspaceId,
		})
			.select('id')
			.first();

		if (!membership) throw new AppException('NOT_FOUND');

		return this.authenticate({ userId, workspaceId, client });
	}

	async logout(rawToken: string): Promise<void> {
		await this.tokens.revoke(rawToken);
	}

	async session({
		userId,
		workspaceId,
	}: {
		userId: string;
		workspaceId: string;
	}): Promise<Session> {
		return this.sessionOf({ principal: await this.principalOf({ userId, workspaceId }) });
	}

	async updateProfile({
		userId,
		workspaceId,
		input,
	}: {
		userId: string;
		workspaceId: string;
		input: PatchProfileInput;
	}): Promise<Session['user']> {
		const row = await this.db.orm.public.User.whereUnique({ id: userId }).first();
		if (!row) throw new AppException('NOT_FOUND');

		const patch: { avatar?: string; email?: string; username?: string } = {};

		if (input.avatar !== undefined) patch.avatar = input.avatar;

		if (input.email !== undefined) {
			if (input.email !== row.email)
				await assertUserFieldFree({ db: this.db, field: 'email', value: input.email });
			patch.email = input.email;
		}

		if (input.username !== undefined) {
			if (input.username !== row.username)
				await assertUserFieldFree({
					db: this.db,
					field: 'username',
					value: input.username,
				});
			patch.username = input.username;
		}

		if (Object.keys(patch).length > 0)
			await this.db.orm.public.User.whereUnique({ id: userId }).update(patch);

		const session = await this.session({ userId, workspaceId });
		return session.user;
	}

	private async assertWorkspaceSlugFree(slug: string): Promise<void> {
		const taken = await this.db.orm.public.Workspace.whereUnique({ slug }).select('id').first();

		if (!taken) return;

		const message = 'That workspace URL is taken';
		const details: FieldError[] = [{ path: 'workspaceSlug', message }];
		throw new AppException({ code: 'CONFLICT', message, details });
	}

	private async sessionIdOf({
		rotated,
		client,
	}: {
		rotated: RotatedSession;
		client: ClientInfo;
	}): Promise<string> {
		if (rotated.sessionId !== null) return rotated.sessionId;

		const opened = await this.sessions.open({
			userId: rotated.userId,
			workspaceId: rotated.workspaceId,
			expiresAt: rotated.refreshExpiresAt,
			ipAddress: client.ipAddress,
			userAgent: client.userAgent,
		});
		await this.tokens.bindSession({ tokenId: rotated.refreshTokenId, sessionId: opened.id });
		return opened.id;
	}

	private async authenticate({
		userId,
		workspaceId,
		client,
	}: {
		userId: string;
		workspaceId: string;
		client: ClientInfo;
	}): Promise<AuthenticatedResult> {
		const principal = await this.principalOf({ userId, workspaceId });
		const opened = await this.sessions.open({
			userId,
			workspaceId,
			expiresAt: new Date(Date.now() + this.tokens.refreshTtlMs()),
			ipAddress: client.ipAddress,
			userAgent: client.userAgent,
		});
		const tokens = await this.tokens.issue({
			claims: claimsOf({ principal, sessionId: opened.id }),
			sessionId: opened.id,
		});
		const session = await this.sessionOf({ principal });

		return { ...session, accessToken: tokens.accessToken, tokens };
	}

	private async principalOf({
		userId,
		workspaceId,
	}: {
		userId: string;
		workspaceId: string;
	}): Promise<ResolvedPrincipal> {
		const principal = await this.authorization.resolvePrincipal({ userId, workspaceId });

		if (!principal)
			throw new AppException({
				code: 'FORBIDDEN',
				message: 'You are not a member of that workspace',
			});

		return principal;
	}

	private async sessionOf({ principal }: { principal: ResolvedPrincipal }): Promise<Session> {
		const memberships = await this.db.orm.public.Membership.where({ userId: principal.id })
			.include('workspace', (workspace) => workspace.select(...workspaceWireFields))
			.orderBy((member) => member.createdAt.asc())
			.all();

		const workspaces = memberships.map((member) => required(member.workspace));
		const workspace = workspaces.find((candidate) => candidate.id === principal.workspaceId);

		if (!workspace) throw new AppException('NOT_FOUND');

		return {
			user: toWireMember({ row: principal, roles: principal.roles }),
			permissions: principal.permissions,
			workspace: toWireWorkspace(workspace),
			workspaces: workspaces.map(toWireWorkspace),
		};
	}
}
