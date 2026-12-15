import pg from 'pg';
import { describe, expect, it } from 'vitest';
import { DbPool } from './index.js';

describe('DbPool', () => {
	it('refuses new checkouts after close without dialing', async () => {
		const pool = new DbPool({
			connectionString: 'postgresql://nobody@127.0.0.1:1/none',
			max: 1,
			acquireTimeoutMillis: 50,
			connectionTimeoutMillis: 1_000,
			sessionSettings: { application_name: 'test' },
		});

		expect(pool.pool).toBeInstanceOf(pg.Pool);

		await pool.close();

		await expect(pool.pool.connect()).rejects.toThrow('closing');
		expect(pool.snapshot).toMatchObject({ max: 1, checkedOut: 0, waiting: 0 });
	});
});
