import { describe, expect, it } from 'vitest';
import { MEMBER_CSV_HEADER, memberCsvLine } from './index.js';

const member = (input: Partial<Parameters<typeof memberCsvLine>[0]>) => ({
	id: 'user-1',
	email: 'owner@lumo.dev',
	username: 'olivia',
	avatar: 'notionists:olivia',
	roles: [{ key: 'OWNER', name: 'Owner' }],
	createdAt: '2026-01-01T00:00:00.000Z',
	lastActiveAt: null,
	...input,
});

describe('member CSV', () => {
	it('writes a header once, before any row', () => {
		expect(MEMBER_CSV_HEADER).toBe('username,email,roles\n');
	});

	it('joins role keys with a space', () => {
		expect(
			memberCsvLine(
				member({
					roles: [
						{ key: 'OWNER', name: 'Owner' },
						{ key: 'MEMBER', name: 'Member' },
					],
				}),
			),
		).toBe('olivia,owner@lumo.dev,OWNER MEMBER\n');
	});

	it('quotes a value that carries a comma, a quote or a newline', () => {
		expect(memberCsvLine(member({ username: 'o,livia' }))).toContain('"o,livia"');
		expect(memberCsvLine(member({ username: 'o"livia' }))).toContain('"o""livia"');
		expect(memberCsvLine(member({ username: 'o\nlivia' }))).toContain('"o\nlivia"');
	});
});
