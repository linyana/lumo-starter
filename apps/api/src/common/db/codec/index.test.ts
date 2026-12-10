import { Logger } from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { decodePermissions } from './index.js';

const silenceWarn = () => vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);

describe('decodePermissions', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('collapses repeats', () => {
		expect(decodePermissions(['member:read', 'member:read'])).toEqual(['member:read']);
	});

	it('drops a key that left the catalog instead of throwing on the request path', () => {
		const warn = silenceWarn();

		expect(decodePermissions(['member:read', 'member:archive'])).toEqual(['member:read']);
		expect(warn).toHaveBeenCalledWith(expect.stringContaining('member:archive'));
	});

	it('reads an empty list as an empty grant', () => {
		expect(decodePermissions([])).toEqual([]);
	});
});
