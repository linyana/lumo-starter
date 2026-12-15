import { SqlConnectionError } from '@prisma/orm-family-sql/errors';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AcquireGate } from './index.js';

describe('AcquireGate', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('grants up to max immediately', async () => {
		const gate = new AcquireGate({ max: 2, acquireTimeoutMillis: 1_000 });

		await gate.acquire();
		await gate.acquire();

		expect(gate.snapshot).toEqual({ checkedOut: 2, waiting: 0 });
	});

	it('hands a released slot to the next waiter', async () => {
		const gate = new AcquireGate({ max: 1, acquireTimeoutMillis: 1_000 });
		const releaseFirst = await gate.acquire();

		const pending = gate.acquire();
		expect(gate.snapshot).toEqual({ checkedOut: 1, waiting: 1 });

		releaseFirst();
		const releaseSecond = await pending;

		expect(gate.snapshot).toEqual({ checkedOut: 1, waiting: 0 });
		releaseSecond();
		expect(gate.snapshot).toEqual({ checkedOut: 0, waiting: 0 });
	});

	it('rejects with a transient connection error when no slot frees in time', async () => {
		const gate = new AcquireGate({ max: 1, acquireTimeoutMillis: 250 });
		await gate.acquire();

		const timedOut = gate.acquire().catch((error: unknown) => error);
		await vi.advanceTimersByTimeAsync(250);
		const error = await timedOut;

		expect(error).toBeInstanceOf(SqlConnectionError);
		expect(error).toMatchObject({ transient: true });
		expect((error as Error).message).toContain('within 250 ms (pool max 1)');
	});

	it('drops a waiter that timed out instead of granting it a later release', async () => {
		const gate = new AcquireGate({ max: 1, acquireTimeoutMillis: 100 });
		const release = await gate.acquire();
		const timedOut = gate.acquire().catch((error: unknown) => error);

		await vi.advanceTimersByTimeAsync(100);
		expect(await timedOut).toBeInstanceOf(SqlConnectionError);

		release();
		expect(gate.snapshot).toEqual({ checkedOut: 0, waiting: 0 });
	});

	it('counts a release only once', async () => {
		const gate = new AcquireGate({ max: 1, acquireTimeoutMillis: 100 });
		const release = await gate.acquire();

		release();
		release();

		expect(gate.snapshot).toEqual({ checkedOut: 0, waiting: 0 });
	});

	it('fails waiting and later acquisitions after close', async () => {
		const gate = new AcquireGate({ max: 1, acquireTimeoutMillis: 5_000 });
		await gate.acquire();
		const waiting = gate.acquire().catch((error: unknown) => error);

		gate.close(new SqlConnectionError('closing', { transient: true }));

		expect(await waiting).toMatchObject({ message: 'closing' });
		await expect(gate.acquire()).rejects.toMatchObject({ message: 'closing' });
	});
});
