import { ONLINE_WINDOW_MS } from '../constants';
import type { SessionStatus } from '../types';

export const isOnlineAt = ({
	lastActiveAt,
	now = Date.now(),
}: {
	lastActiveAt: string | Date | null | undefined;
	now?: number;
}): boolean => {
	if (lastActiveAt === null || lastActiveAt === undefined) return false;

	const activeAt =
		lastActiveAt instanceof Date ? lastActiveAt.getTime() : new Date(lastActiveAt).getTime();
	if (!Number.isFinite(activeAt)) return false;

	return now - activeAt <= ONLINE_WINDOW_MS;
};

export const isActiveSessionStatus = (status: SessionStatus): boolean =>
	status === 'online' || status === 'idle';
