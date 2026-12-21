import {
	ONLINE_WINDOW_MS,
	type LoginSession as WireLoginSession,
	type SessionStatus,
} from '@lumo/shared';
import { required } from '../../../common/db/required/index.js';

export type SessionWireRow = {
	id: string;
	userId: string;
	loginAt: Date;
	lastActiveAt: Date;
	expiresAt: Date;
	logoutAt: Date | null;
	revokedAt: Date | null;
	ipAddress: string | null;
	userAgent: string | null;
	user: { email: string; username: string } | null;
};

type SessionTiming = Pick<SessionWireRow, 'lastActiveAt' | 'expiresAt' | 'logoutAt' | 'revokedAt'>;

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
	row: SessionWireRow;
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
