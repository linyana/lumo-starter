export const isProduction = (): boolean => process.env.NODE_ENV === 'production';

/** A container platform assigns the port; the local default is what the README documents. */
export const PORT = Number(process.env['PORT'] ?? 3000);
export const LOG_LEVEL = 'info';

export const ACCESS_TOKEN_TTL = '5m' as const;
export const REFRESH_TOKEN_TTL_DAYS = 30;

/** Per instance, per actor. `THROTTLE_LIMIT` exists so a load run measures the API instead of the
 * limiter; leave it unset in production. */
export const THROTTLE = {
	ttl: 60_000,
	limit: Number(process.env['THROTTLE_LIMIT'] ?? 120),
} as const;

export const DB_POOL = {
	max: 10,
	// A handshake, not a statement. Kept short so a saturated pool fails as a retryable 503
	// instead of parking the request: a caller that waits 20 s cannot tell it from a hang.
	connectionTimeoutMillis: 3_000,
	idleTimeoutMillis: 30_000,
} as const;

/**
 * Sent in each connection's startup packet. A startup setting is the session default, so it
 * survives `RESET ALL` and a transaction-pooling proxy cannot move it off the connection that
 * serves the statement — which a per-client `SET` cannot promise.
 */
export const DB_SESSION = {
	statement_timeout: 10_000,
	application_name: 'lumo-api',
} as const;

export const DB_TRANSACTION = { timeout: 10_000 } as const;

export const DB_CONNECT_RETRY = { attempts: 3, backoffMs: 1_000 } as const;
