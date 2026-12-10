import { Injectable } from '@nestjs/common';
import type {
	AuthResult,
	FieldError,
	LoginInput,
	PatchProfileInput,
	RegisterInput,
	Session,
} from '@lumo/shared';
import argon2 from 'argon2';
import { PrismaService } from '../../common/db/prisma.service.js';
import { required } from '../../common/db/required/index.js';
import { assertUserFieldFree } from '../../common/db/unique/index.js';
import { AppException } from '../../common/errors/app.exception.js';
import { AuthorizationService } from '../authorization/authorization.service.js';
import { replaceAssignments, roleByKey } from '../roles/assignments/index.js';
import { toWireMember } from '../members/mapper/index.js';
import { toWireWorkspace, workspaceWireFields } from '../workspaces/mapper/index.js';
import { TokenService, type IssuedTokens } from './token.service.js';

type AuthenticatedResult = AuthResult & { tokens: IssuedTokens };

@Injectable()
export class AuthService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly tokens: TokenService,
		private readonly authorization: AuthorizationService,
	) {}

	async register(input: RegisterInput): Promise<AuthenticatedResult> {
		await assertUserFieldFree({ prisma: this.prisma, field: 'email', value: input.email });
		await assertUserFieldFree({ prisma: this.prisma, field: 'username', value: input.username });
		await this.assertWorkspaceSlugFree(input.workspaceSlug);

		const passwordHash = await argon2.hash(input.password);

		const created = await this.prisma.transaction(async (tx) => {
			const user = await tx.orm.public.User.create({
				email: input.email,
				username: input.username,
				passwordHash,
			});

			const workspace = await tx.orm.public.Workspace.create({
				slug: input.workspaceSlug,
				name: input.workspaceSlug,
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

		return this.authenticate({ userId: created.user.id, workspaceId: created.workspace.id });
	}

	async login(input: LoginInput): Promise<AuthenticatedResult> {
		const row = await this.prisma.orm.public.User.whereUnique({ email: input.email }).first();

		if (!row)
			throw new AppException({ code: 'UNAUTHORIZED', message: 'Incorrect email or password' });

		const valid = await argon2.verify(row.passwordHash, input.password);
		if (!valid)
			throw new AppException({ code: 'UNAUTHORIZED', message: 'Incorrect email or password' });

		const membership = await this.prisma.orm.public.Membership.where({ userId: row.id })
			.orderBy((member) => member.createdAt.asc())
			.select('workspaceId')
			.first();

		if (!membership)
			throw new AppException({
				code: 'FORBIDDEN',
				message: 'You are not a member of any workspace',
			});

		return this.authenticate({ userId: row.id, workspaceId: membership.workspaceId });
	}

	async refresh(rawToken: string): Promise<AuthenticatedResult> {
		const { userId, workspaceId, tokens } = await this.tokens.rotate(rawToken);
		const session = await this.session({ userId, workspaceId });

		return { ...session, accessToken: tokens.accessToken, tokens };
	}

	async switchWorkspace({
		userId,
		workspaceId,
	}: {
		userId: string;
		workspaceId: string;
	}): Promise<AuthenticatedResult> {
		const membership = await this.prisma.orm.public.Membership.whereUnique({
			userId,
			workspaceId,
		})
			.select('id')
			.first();

		if (!membership) throw new AppException('NOT_FOUND');

		return this.authenticate({ userId, workspaceId });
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
		const actor = await this.authorization.resolveActor({ userId, workspaceId });

		if (!actor)
			throw new AppException({
				code: 'FORBIDDEN',
				message: 'You are not a member of that workspace',
			});

		const memberships = await this.prisma.orm.public.Membership.where({ userId })
			.include('workspace', (workspace) => workspace.select(...workspaceWireFields))
			.orderBy((member) => member.createdAt.asc())
			.all();

		const workspaces = memberships.map((member) => required(member.workspace));
		const workspace = workspaces.find((candidate) => candidate.id === workspaceId);

		if (!workspace) throw new AppException('NOT_FOUND');

		return {
			user: toWireMember({ row: actor, roles: actor.roles }),
			permissions: actor.permissions,
			workspace: toWireWorkspace(workspace),
			workspaces: workspaces.map(toWireWorkspace),
		};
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
		const row = await this.prisma.orm.public.User.whereUnique({ id: userId }).first();
		if (!row) throw new AppException('NOT_FOUND');

		const patch: { email?: string; username?: string } = {};

		if (input.email !== undefined) {
			if (input.email !== row.email)
				await assertUserFieldFree({ prisma: this.prisma, field: 'email', value: input.email });
			patch.email = input.email;
		}

		if (input.username !== undefined) {
			if (input.username !== row.username)
				await assertUserFieldFree({
					prisma: this.prisma,
					field: 'username',
					value: input.username,
				});
			patch.username = input.username;
		}

		if (Object.keys(patch).length > 0)
			await this.prisma.orm.public.User.whereUnique({ id: userId }).update(patch);

		const session = await this.session({ userId, workspaceId });
		return session.user;
	}

	private async assertWorkspaceSlugFree(slug: string): Promise<void> {
		const taken = await this.prisma.orm.public.Workspace.whereUnique({ slug }).select('id').first();

		if (!taken) return;

		const message = 'That workspace URL is taken';
		const details: FieldError[] = [{ path: 'workspaceSlug', message }];
		throw new AppException({ code: 'CONFLICT', message, details });
	}

	private async authenticate({
		userId,
		workspaceId,
	}: {
		userId: string;
		workspaceId: string;
	}): Promise<AuthenticatedResult> {
		const tokens = await this.tokens.issue({ userId, workspaceId });
		const session = await this.session({ userId, workspaceId });

		return { ...session, accessToken: tokens.accessToken, tokens };
	}
}
