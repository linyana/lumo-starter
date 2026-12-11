import { Logger, type ArgumentsHost } from '@nestjs/common';
import { SqlConnectionError, SqlQueryError } from '@prisma/orm-family-sql/errors';
import type { ApiFailure } from '@lumo/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AllExceptionsFilter } from './all-exceptions.filter.js';

const run = (exception: unknown): { status: number; body: ApiFailure } => {
	vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
	vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);

	const captured = { status: 0, body: undefined as unknown as ApiFailure };
	const host = {
		switchToHttp: () => ({
			getRequest: () => ({ method: 'GET', url: '/api/members/assignable-roles' }),
			getResponse: () => ({
				status: (status: number) => {
					captured.status = status;
					return { json: (body: ApiFailure) => void (captured.body = body) };
				},
			}),
		}),
	} as unknown as ArgumentsHost;

	new AllExceptionsFilter().catch(exception, host);

	return captured;
};

describe('AllExceptionsFilter', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('reads a connection failure as retryable, not as a bug', () => {
		const { status, body } = run(
			new SqlConnectionError('Connection terminated due to connection timeout'),
		);

		expect(status).toBe(503);
		expect(body.error.code).toBe('SERVICE_UNAVAILABLE');
	});

	it('keeps a statement failure as internal', () => {
		const { status, body } = run(new SqlQueryError('syntax error', { sqlState: '42601' }));

		expect(status).toBe(500);
		expect(body.error.code).toBe('INTERNAL');
	});

	it('keeps an unknown error as internal', () => {
		const { status, body } = run(new Error('boom'));

		expect(status).toBe(500);
		expect(body.error.code).toBe('INTERNAL');
	});
});
