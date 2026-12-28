import { describe, expect, it } from 'vitest';
import { openSecret, sealSecret } from './index.js';

const SECRET = 'test-secret-at-least-32-characters-long';

describe('crypto', () => {
	it('round-trips a sealed secret', () => {
		const sealed = sealSecret({ plaintext: 'sk-live-1234', secret: SECRET });

		expect(sealed).not.toContain('sk-live-1234');
		expect(openSecret({ sealed, secret: SECRET })).toBe('sk-live-1234');
	});

	it('seals the same plaintext differently each time', () => {
		expect(sealSecret({ plaintext: 'same', secret: SECRET })).not.toBe(
			sealSecret({ plaintext: 'same', secret: SECRET }),
		);
	});

	it('refuses a wrong secret or a tampered payload', () => {
		const sealed = sealSecret({ plaintext: 'sk-live-1234', secret: SECRET });
		const tampered = `${sealed.slice(0, -4)}AAAA`;

		expect(openSecret({ sealed, secret: 'another-secret-at-least-32-characters' })).toBeNull();
		expect(openSecret({ sealed: tampered, secret: SECRET })).toBeNull();
		expect(openSecret({ sealed: 'not-a-sealed-secret', secret: SECRET })).toBeNull();
	});
});
