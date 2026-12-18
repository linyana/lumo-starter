import { describe, expect, it } from 'vitest';
import { firstErrorName, hasErrors, repeatErrorName } from './index';

describe('form errors', () => {
	it('treats empty error lists as no error', () => {
		expect(hasErrors({ email: [] })).toBe(false);
		expect(firstErrorName({ errors: { email: [] } })).toBeUndefined();
	});

	it('picks the first field error and skips the root issue', () => {
		expect(
			firstErrorName({ errors: { '(root)': 'Form is invalid.', email: 'Enter email.' } }),
		).toBe('email');
		expect(firstErrorName({ errors: { email: 'Enter email.', name: 'Enter name.' } })).toBe(
			'email',
		);
	});

	it('follows rendered field order when the form supplies one', () => {
		expect(
			firstErrorName({
				errors: { email: 'Enter email.', username: 'Enter username.' },
				order: ['username', 'email'],
			}),
		).toBe('username');
	});

	it('nudges the first current error only when errors already existed and still exist', () => {
		expect(
			repeatErrorName({
				shown: { email: 'Enter email.' },
				next: { email: 'Enter email.', name: 'Enter name.' },
			}),
		).toBe('email');

		expect(
			repeatErrorName({
				shown: { email: 'Enter email.' },
				next: { email: 'Enter email.', name: 'Enter name.' },
				order: ['name', 'email'],
			}),
		).toBe('name');

		expect(
			repeatErrorName({
				shown: { email: 'Enter email.' },
				next: { name: 'Enter name.' },
			}),
		).toBe('name');

		expect(
			repeatErrorName({
				shown: {},
				next: { email: 'Enter email.' },
			}),
		).toBeUndefined();

		expect(
			repeatErrorName({
				shown: { email: 'Enter email.' },
				next: {},
			}),
		).toBeUndefined();
	});
});
