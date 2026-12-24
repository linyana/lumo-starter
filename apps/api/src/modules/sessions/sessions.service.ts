import { Injectable } from '@nestjs/common';
import {
	IP_ADDRESS_MAX,
	ONLINE_WINDOW_MS,
	USER_AGENT_MAX,
	type ListSessionsQuery,
	type LoginSession as WireLoginSession,
	type Paginated,
	type SessionStatus,
} from '@lumo/shared';
import { all, or } from '@prisma/orm-postgres/orm-client';
import { DbService } from '../../common/db/db.service.js';
import type { OrmSource } from '../../common/db/db.service.js';
import { required } from '../../common/db/required/index.js';
import { AppException } from '../../common/errors/app.exception.js';
import { paginate } from '../../common/pagination/index.js';
import type { AuthPrincipal } from '../../common/types/index.js';
import { AuditService } from '../audit/audit.service.js';
import { toWireSession, type SessionWireRow } from './mapper/index.js';

const sessionView = (client: OrmSource) =>
	client.orm.public.LoginSession.include('user', (user) => user.select('email', 'username'));

const sessionsIn = ({
	client,
	workspaceId,
	search,
	userId,
	status,
	now,
}: {
	client: OrmSource;
	workspaceId: string;
	search?: string;
	userId?: string;
	status?: SessionStatus;
	now: Date;
}) => {
	const cutoff = new Date(now.getTime() - ONLINE_WINDOW_MS);
	const filtered = client.orm.public.LoginSession.where({ workspaceId })
		.where((session) =>
			search === undefined
				? all()
				: session.user.some((user) =>
						or(user.email.ilike(`%${search}%`), user.username.ilike(`%${search}%`)),
					),
		)
		.where((session) => (userId === undefined ? all() : session.userId.eq(userId)));

	if (status === undefined) return filtered;

	if (status === 'revoked') {
		return filtered.where((session) => session.revokedAt.isNotNull());
	}

	const open = filtered
		.where((session) => session.revokedAt.isNull())
		.where((session) => session.logoutAt.isNull());

	if (status === 'ended') {
		return filtered
			.where((session) => session.revokedAt.isNull())
			.where((session) => session.logoutAt.isNotNull());
	}

	if (status === 'expired') {
		return open.where((session) => session.expiresAt.lte(now));
	}

	if (status === 'online') {
		return open
			.where((session) => session.expiresAt.gt(now))
			.where((session) => session.lastActiveAt.gte(cutoff));
	}

	return open
		.where((session) => session.expiresAt.gt(now))
		.where((session) => session.lastActiveAt.lt(cutoff));
};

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
		const descending = (query.order ?? 'desc') === 'desc';

		const page = await paginate<SessionWireRow>({
			db: this.db,
			query,
			find: ({ client, window }) => {
				const collection = sessionsIn({
					client,
					workspaceId: principal.workspaceId,
					search: query.search,
					userId: query.userId,
					status: query.status,
					now,
				})
					.include('user', (user) => user.select('email', 'username'))
					.limit(window.limit)
					.offset(window.offset);

				if ((query.sort ?? 'loginAt') === 'loginAt') {
					return descending
						? collection.orderBy((session) => session.loginAt.desc()).all()
						: collection.orderBy((session) => session.loginAt.asc()).all();
				}

				return descending
					? collection.orderBy((session) => session.lastActiveAt.desc()).all()
					: collection.orderBy((session) => session.lastActiveAt.asc()).all();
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
