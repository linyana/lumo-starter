import { describe, expect, it } from 'vitest';
import { AppException } from '../../../common/errors/app.exception.js';
import { freeKeyOf, slugOf } from './index.js';

describe('slugOf', () => {
	it('folds a name into a key', () => {
		expect(slugOf('Billing Admin')).toBe('billing-admin');
	});

	it('drops what a key cannot carry', () => {
		expect(slugOf('  Billing & Admin!!  ')).toBe('billing-admin');
	});

	it('keeps a name that is nothing but accents', () => {
		expect(slugOf('Café Admin')).toBe('cafe-admin');
	});

	it('falls back when the name leaves nothing behind', () => {
		expect(slugOf('角色')).toBe('role');
		expect(slugOf('A')).toBe('role');
	});

	it('stays inside the key length the schema allows', () => {
		expect(slugOf('a'.repeat(80))).toHaveLength(24);
	});
});

describe('freeKeyOf', () => {
	it('takes the slug when nothing holds it', () => {
		expect(freeKeyOf({ name: 'Billing Admin', taken: new Set() })).toBe('billing-admin');
	});

	it('numbers from two, so the first holder keeps the plain key', () => {
		expect(freeKeyOf({ name: 'Billing Admin', taken: new Set(['billing-admin']) })).toBe(
			'billing-admin-2',
		);
	});

	it('skips every key already taken', () => {
		const taken = new Set(['billing-admin', 'billing-admin-2', 'billing-admin-3']);

		expect(freeKeyOf({ name: 'Billing Admin', taken })).toBe('billing-admin-4');
	});

	it('keeps a numbered key inside the schema length', () => {
		const taken = new Set([slugOf('a'.repeat(80))]);
		const key = freeKeyOf({ name: 'a'.repeat(80), taken });

		expect(key.endsWith('-2')).toBe(true);
		expect(key.length).toBeLessThanOrEqual(32);
	});

	it('refuses a workspace that exhausted the numbering', () => {
		const taken = new Set(['billing-admin']);
		for (let suffix = 2; suffix < 100; suffix += 1) taken.add(`billing-admin-${suffix}`);

		expect(() => freeKeyOf({ name: 'Billing Admin', taken })).toThrow(AppException);
	});
});
