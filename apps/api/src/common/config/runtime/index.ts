export const isProduction = (): boolean => process.env.NODE_ENV === 'production';

/** A container platform assigns the port; the local default is what the README documents. */
export const PORT = Number(process.env['PORT'] ?? 3000);
export const LOG_LEVEL = 'info';

export const ACCESS_TOKEN_TTL = '5m' as const;
export const REFRESH_TOKEN_TTL_DAYS = 30;

/** At most one `lastActiveAt` write per session in this window, however many calls a page makes. */
export const PRESENCE_TOUCH_MS = 60_000;

/** Per instance, per principal. `THROTTLE_LIMIT` exists so a load run measures the API instead of the
 * limiter; leave it unset in production. */
export const THROTTLE = {
	ttl: 60_000,
	limit: Number(process.env['THROTTLE_LIMIT'] ?? 120),
} as const;
