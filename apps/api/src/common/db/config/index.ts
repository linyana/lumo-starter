import type { DbPoolOptions } from '../pool/index.js';

export type DbConfig = {
	readonly url: string;
	readonly pool: {
		readonly max: number;
		readonly connectTimeoutMillis: number;
		readonly acquireTimeoutMillis: number;
		readonly idleTimeoutMillis: number;
	};
	readonly session: {
		readonly applicationName: string;
		readonly statementTimeoutMillis: number;
		readonly idleInTransactionTimeoutMillis: number;
	};
	readonly transactionTimeoutMillis: number;
	readonly retry: {
		readonly attempts: number;
		readonly baseDelayMillis: number;
	};
};

/** The database policy is code, not env: edit a number here when an instance needs a different
 * budget instead of making every deployment reason about optional variables. */
export const DB = {
	pool: {
		max: 10,
		// Opening a connection is a TCP connect plus the startup/auth handshake; a slow handshake
		// is not overload, so it gets more room than waiting for a checked-out connection below.
		connectTimeoutMillis: 10_000,
		// Overload: a saturated pool answers with a retryable 503 instead of parking the request.
		acquireTimeoutMillis: 3_000,
		// Kept long so a quiet dev machine does not rebuild its whole pool on the next page load.
		idleTimeoutMillis: 300_000,
	},
	session: {
		applicationName: 'lumo-api',
		statementTimeoutMillis: 10_000,
		idleInTransactionTimeoutMillis: 10_000,
	},
	transactionTimeoutMillis: 10_000,
	retry: {
		attempts: 8,
		baseDelayMillis: 500,
	},
} as const satisfies Omit<DbConfig, 'url'>;

export const dbConfigOf = (url: string): DbConfig => ({ url, ...DB });

export const endpointOf = (url: string): string => {
	try {
		const { hostname, port } = new URL(url);
		return `${hostname}:${port || '5432'}`;
	} catch {
		return 'DATABASE_URL';
	}
};

/** TCP keepalive so a socket a firewall or NAT dropped is noticed before a query is written to it. */
const TCP_KEEPALIVE_DELAY_MS = 10_000;

export const poolOptionsOf = (config: DbConfig): DbPoolOptions => ({
	connectionString: config.url,
	max: config.pool.max,
	connectionTimeoutMillis: config.pool.connectTimeoutMillis,
	acquireTimeoutMillis: config.pool.acquireTimeoutMillis,
	idleTimeoutMillis: config.pool.idleTimeoutMillis,
	keepAlive: true,
	keepAliveInitialDelayMillis: TCP_KEEPALIVE_DELAY_MS,
	sessionSettings: {
		statement_timeout: String(config.session.statementTimeoutMillis),
		idle_in_transaction_session_timeout: String(config.session.idleInTransactionTimeoutMillis),
		application_name: config.session.applicationName,
	},
});
