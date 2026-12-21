import { ONLINE_WINDOW_MS } from '../constants';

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
