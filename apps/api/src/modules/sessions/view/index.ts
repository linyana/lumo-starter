import { ONLINE_WINDOW_MS, type SessionStatus } from '@lumo/shared';
import { all, or } from '@prisma/orm-postgres/orm-client';
import type { OrmSource } from '../../../common/db/db.service.js';
import { sessionRow } from '../mapper/index.js';

export const sessionView = (client: OrmSource) => sessionRow(client.orm.public.LoginSession);

export const sessionsIn = ({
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
