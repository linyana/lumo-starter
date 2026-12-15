import { describe, expect, it } from 'vitest';
import { DB, dbConfigOf, endpointOf, poolOptionsOf, type DbConfig } from './index.js';

const config: DbConfig = {
	url: 'postgresql://user:pass@127.0.0.1:5432/app?schema=public',
	pool: {
		max: 4,
		connectTimeoutMillis: 9_000,
		acquireTimeoutMillis: 2_500,
		idleTimeoutMillis: 60_000,
	},
	session: {
		applicationName: 'lumo-test',
		statementTimeoutMillis: 8_000,
		idleInTransactionTimeoutMillis: 7_000,
	},
	transactionTimeoutMillis: 7_000,
	retry: { attempts: 3, baseDelayMillis: 100 },
};

describe('DB', () => {
	it('keeps the handshake and the checkout wait as separate budgets', () => {
		expect(DB.pool.connectTimeoutMillis).toBeGreaterThan(DB.pool.acquireTimeoutMillis);
	});

	it('attaches the url from the environment to the code policy', () => {
		expect(dbConfigOf('postgresql://localhost/db')).toMatchObject({
			url: 'postgresql://localhost/db',
			pool: DB.pool,
			session: DB.session,
			transactionTimeoutMillis: DB.transactionTimeoutMillis,
			retry: DB.retry,
		});
	});
});

describe('poolOptionsOf', () => {
	it('gives the handshake and the checkout wait their own timeout', () => {
		const options = poolOptionsOf(config);

		expect(options).toMatchObject({
			connectionString: config.url,
			max: 4,
			connectionTimeoutMillis: 9_000,
			acquireTimeoutMillis: 2_500,
			idleTimeoutMillis: 60_000,
			keepAlive: true,
		});
	});

	it('passes the session settings as strings for the startup packet', () => {
		expect(poolOptionsOf(config).sessionSettings).toEqual({
			statement_timeout: '8000',
			idle_in_transaction_session_timeout: '7000',
			application_name: 'lumo-test',
		});
	});
});

describe('endpointOf', () => {
	it('reads host and port without echoing credentials', () => {
		expect(endpointOf(config.url)).toBe('127.0.0.1:5432');
	});

	it('falls back to the variable name when the url cannot be parsed', () => {
		expect(endpointOf('not a url')).toBe('DATABASE_URL');
	});
});
