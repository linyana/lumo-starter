export const isProduction = (): boolean => process.env.NODE_ENV === 'production';

export const PORT = 3000;
export const LOG_LEVEL = 'info';

export const ACCESS_TOKEN_TTL = '15m' as const;
export const REFRESH_TOKEN_TTL_DAYS = 30;

export const THROTTLE = { ttl: 60_000, limit: 120 } as const;

export const DB_POOL = {
	max: 10,
	min: 2,
	keepAlive: true,
	// A handshake, not a statement: Docker Desktop's port forwarder on Windows can hold one
	// for seconds, so this stays wide enough not to abort a healthy connect.
	connectionTimeoutMillis: 10_000,
	idleTimeoutMillis: 30_000,
	// Server-side cap on a single statement.
	statement_timeout: 10_000,
	// Client-side backstop, above statement_timeout so a live server wins first;
	// it is what aborts queries on a half-open socket, where the server can never answer.
	query_timeout: 12_000,
} as const;

export const DB_TRANSACTION = { timeout: 10_000 } as const;

export const DB_CONNECT_RETRY = { attempts: 3, backoffMs: 1_000 } as const;
