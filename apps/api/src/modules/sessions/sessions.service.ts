import { Injectable } from '@nestjs/common';
import {
	IP_ADDRESS_MAX,
	USER_AGENT_MAX,
	type ListSessionsQuery,
	type LoginSession as WireLoginSession,
	type Paginated,
} from '@lumo/shared';
import { DbService } from '../../common/db/db.service.js';
import type { OrmSource } from '../../common/db/db.service.js';
import { required } from '../../common/db/required/index.js';
import { AppException } from '../../common/errors/app.exception.js';
import { paginate } from '../../common/pagination/index.js';
import type { AuthPrincipal } from '../../common/types/index.js';
import { AuditService } from '../audit/audit.service.js';
import { sessionRow, toWireSession, type SessionRow } from './mapper/index.js';
import { sessionView, sessionsIn } from './view/index.js';

@Injectable()
export class SessionsService {
	constructor(
		private readonly db: DbService,
		private readonly audit: AuditService,
	) {}

	async open({
		userId,
		workspaceId,
		expiresAt,
		ipAddress,
		userAgent,
	}: {
		userId: string;
		workspaceId: string;
		expiresAt: Date;
		ipAddress?: string;
		userAgent?: string;
	}): Promise<{ id: string }> {
		const at = new Date();
		const created = await this.db.transaction(async (tx) => {
			const session = await tx.orm.public.LoginSession.create({
				userId,
				workspaceId,
				loginAt: at,
				lastActiveAt: at,
				expiresAt,
				ipAddress: ipAddress === undefined ? null : ipAddress.slice(0, IP_ADDRESS_MAX),
				userAgent: userAgent === undefined ? null : userAgent.slice(0, USER_AGENT_MAX),
			});
			await tx.orm.public.User.whereUnique({ id: userId }).update({ lastActiveAt: at });
			return session;
		});
		return { id: created.id };
	}

	async extend({
		client,
		sessionId,
		expiresAt,
	}: {
		client: OrmSource;
		sessionId: string;
		expiresAt: Date;
	}): Promise<void> {
		await client.orm.public.LoginSession.whereUnique({ id: sessionId }).update({ expiresAt });
	}

	async close({
		client,
		sessionId,
		at,
	}: {
		client: OrmSource;
		sessionId: string;
		at: Date;
	}): Promise<void> {
		await client.orm.public.LoginSession.where({ id: sessionId })
			.where((session) => session.logoutAt.isNull())
			.where((session) => session.revokedAt.isNull())
			.updateAll({ logoutAt: at });
	}

	async revokeActiveForUser({
		client,
		userId,
		at,
	}: {
		client: OrmSource;
		userId: string;
		at: Date;
	}): Promise<void> {
		await client.orm.public.LoginSession.where({ userId })
			.where((session) => session.revokedAt.isNull())
			.where((session) => session.logoutAt.isNull())
			.where((session) => session.expiresAt.gt(at))
			.updateAll({ revokedAt: at });
	}

	async list({
		principal,
		query,
	}: {
		principal: AuthPrincipal;
		query: ListSessionsQuery;
	}): Promise<Paginated<WireLoginSession>> {
		const now = new Date();

		const page = await paginate<SessionRow>({
			db: this.db,
			query,
			find: ({ client, window }) => {
				const sortBy = query.sort ?? 'loginAt';
				const orderBy = query.order ?? 'desc';

				return sessionRow(
					sessionsIn({
						client,
						workspaceId: principal.workspaceId,
						search: query.search,
						userId: query.userId,
						status: query.status,
						now,
					}),
				)
					.orderBy((session) => {
						const column = {
							loginAt: session.loginAt,
							lastActiveAt: session.lastActiveAt,
						}[sortBy];

						return column[orderBy]();
					})
					.limit(window.limit)
					.offset(window.offset)
					.all();
			},
			count: ({ client }) =>
				sessionsIn({
					client,
					workspaceId: principal.workspaceId,
					search: query.search,
					userId: query.userId,
					status: query.status,
					now,
				})
					.aggregate((aggregate) => ({ total: aggregate.count() }))
					.then(({ total }) => total),
		});

		return {
			...page,
			items: page.items.map((row) =>
				toWireSession({ row, now, currentSessionId: principal.sessionId }),
			),
		};
	}

	async revoke({ principal, id }: { principal: AuthPrincipal; id: string }): Promise<void> {
		const row = await sessionView(this.db)
			.where({ workspaceId: principal.workspaceId })
			.where({ id })
			.first();

		if (!row) throw new AppException('NOT_FOUND');

		const now = new Date();
		if (
			row.revokedAt !== null ||
			row.logoutAt !== null ||
			row.expiresAt.getTime() <= now.getTime()
		) {
			throw new AppException({ code: 'CONFLICT', message: 'That session has already ended' });
		}

		const user = required(row.user);

		await this.db.transaction(async (tx) => {
			await tx.orm.public.LoginSession.whereUnique({ id }).update({ revokedAt: now });
			await tx.orm.public.RefreshToken.where({ sessionId: id })
				.where((token) => token.revokedAt.isNull())
				.updateAll({ revokedAt: now });
			await this.audit.record({
				client: tx,
				principal,
				action: 'session.revoked',
				targetType: 'session',
				targetId: id,
				before: {
					user: user.email,
					loginAt: row.loginAt.toISOString(),
					ipAddress: row.ipAddress,
				},
				after: { user: user.email, revoked: true },
			});
		});
	}
}
