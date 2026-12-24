import { describe, expect, it } from 'vitest';
import { PROVIDER_SLUG_MAX, PROVIDER_SLUG_MIN } from '../constants';
import { providerSlugFrom, providerSlugSchema } from './index';

describe('providerSlugFrom', () => {
	it('slugifies a Latin name', () => {
		expect(providerSlugFrom({ name: 'OpenRouter Personal' })).toBe('openrouter-personal');
	});

	it('falls back to the vendor when the name has no Latin letters', () => {
		expect(providerSlugFrom({ name: '我的账号', vendor: 'openrouter' })).toBe('openrouter');
	});

	it('falls back to "provider" when neither gives one', () => {
		expect(providerSlugFrom({ name: '我的账号' })).toBe('provider');
	});

	it('caps the length without leaving a trailing hyphen', () => {
		const slug = providerSlugFrom({ name: 'a'.repeat(60) });

		expect(slug).toHaveLength(PROVIDER_SLUG_MAX);
		expect(slug.endsWith('-')).toBe(false);
	});

	it('never produces a slug the schema refuses', () => {
		const names = ['OpenRouter Personal', '我的账号', 'a', 'A--B  c', 'x'.repeat(80)];

		for (const name of names) {
			const slug = providerSlugFrom({ name, vendor: 'OpenRouter' });
			expect(slug.length).toBeGreaterThanOrEqual(PROVIDER_SLUG_MIN);
			expect(providerSlugSchema.safeParse(slug).success).toBe(true);
		}
	});
});
