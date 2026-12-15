import { Logger } from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { queryMetrics } from './index.js';

describe('queryMetrics', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('logs the statement that was actually sent when it crosses the slow threshold', async () => {
		const warn = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
		const ctx = {};

		await queryMetrics.beforeEncode?.({ sql: 'SELECT $1 FROM members' } as never, ctx as never);
		await queryMetrics.activityEnded?.(
			{ kind: 'statement' } as never,
			{
				kind: 'statement',
				outcome: 'succeeded',
				latencyMs: 250,
				returns: 'rows',
				rowCount: 1,
				source: 'driver',
			},
			ctx as never,
		);

		expect(warn).toHaveBeenCalledWith(expect.stringContaining('250 ms (succeeded, 1 rows)'));
		expect(warn).toHaveBeenCalledWith(expect.stringContaining('SELECT $1 FROM members'));
	});
});
