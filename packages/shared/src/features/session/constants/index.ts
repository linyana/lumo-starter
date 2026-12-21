import type { SessionStatus } from '../types';

/** A session is shown as online while its `lastActiveAt` is inside this window. */
export const ONLINE_WINDOW_MS = 10 * 60_000;

export const IP_ADDRESS_MAX = 64;

export const USER_AGENT_MAX = 512;

export const SESSION_STATUSES = ['online', 'idle', 'ended', 'revoked', 'expired'] as const;

export const SESSION_STATUS_META = {
	online: 'Online',
	idle: 'Idle',
	ended: 'Signed out',
	revoked: 'Revoked',
	expired: 'Expired',
} satisfies Record<SessionStatus, string>;
