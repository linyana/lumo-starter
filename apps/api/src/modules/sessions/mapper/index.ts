import {
	ONLINE_WINDOW_MS,
	type LoginSession as WireLoginSession,
	type SessionStatus,
} from '@lumo/shared';
import type { ResultType } from '@prisma/orm-postgres/components/runtime';
import type { Db } from '../../../common/db/db.service.js';
import type { Plain } from '../../../common/db/plain/index.js';
import { required } from '../../../common/db/required/index.js';

export const sessionUserRow = (user: Pick<Db['orm']['public']['User'], 'select'>) =>
	user.select('email', 'username');

export const sessionRow = (session: Db['orm']['public']['LoginSession']) =>
	session.include('user', sessionUserRow);

export type SessionRow = Plain<ResultType<ReturnType<typeof sessionRow>>>;

type SessionTiming = Pick<SessionRow, 'lastActiveAt' | 'expiresAt' | 'logoutAt' | 'revokedAt'>;

export const sessionStatusOf = ({ row, now }: { row: SessionTiming; now: Date }): SessionStatus => {
	if (row.revokedAt !== null) return 'revoked';
	if (row.logoutAt !== null) return 'ended';
	if (row.expiresAt.getTime() <= now.getTime()) return 'expired';
	return now.getTime() - row.lastActiveAt.getTime() <= ONLINE_WINDOW_MS ? 'online' : 'idle';
};

const isoOf = (value: Date | null): string | null => (value === null ? null : value.toISOString());

export const toWireSession = ({
	row,
	now,
	currentSessionId,
}: {
	row: SessionRow;
	now: Date;
	currentSessionId: string;
}): WireLoginSession => {
	const user = required(row.user);

	return {
		id: row.id,
		userId: row.userId,
		username: user.username,
		email: user.email,
		loginAt: row.loginAt.toISOString(),
		lastActiveAt: row.lastActiveAt.toISOString(),
		expiresAt: row.expiresAt.toISOString(),
		logoutAt: isoOf(row.logoutAt),
		revokedAt: isoOf(row.revokedAt),
		ipAddress: row.ipAddress,
		userAgent: row.userAgent,
		status: sessionStatusOf({ row, now }),
		current: row.id === currentSessionId,
	};
};
