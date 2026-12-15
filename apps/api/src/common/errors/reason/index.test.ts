import { describe, expect, it } from 'vitest';
import { reasonOf } from './index.js';

describe('reasonOf', () => {
	it('joins the messages of a cause chain', () => {
		const error = new Error('Connection terminated due to connection timeout', {
			cause: new Error('timeout expired'),
		});

		expect(reasonOf(error)).toBe(
			'Connection terminated due to connection timeout; timeout expired',
		);
	});

	it('reads the attempts inside an AggregateError', () => {
		const error = new AggregateError([new Error('ECONNREFUSED')], 'connect failed');

		expect(reasonOf(error)).toBe('connect failed; ECONNREFUSED');
	});

	it('falls back to the error name for a message-less wrapper', () => {
		class EmptyError extends Error {
			constructor() {
				super('');
			}
		}

		expect(reasonOf(new EmptyError())).toBe('Error');
	});
});
