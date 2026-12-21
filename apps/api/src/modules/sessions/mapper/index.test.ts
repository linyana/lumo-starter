import { ONLINE_WINDOW_MS } from '@lumo/shared';
import { describe, expect, it } from 'vitest';
import { sessionStatusOf } from './index.js';

const NOW = new Date(Date.UTC(2026, 11, 21, 12, 0, 0));

const timing = {
	lastActiveAt: new Date(NOW.getTime() - 60_000),
	expiresAt: new Date(NOW.getTime() + 60 * 60_000),
	logoutAt: null,
	revokedAt: null,
};

describe('sessionStatusOf', () => {
	it('calls recent activity online and older activity idle', () => {
		expect(sessionStatusOf({ row: timing, now: NOW })).toBe('online');
		expect(
			sessionStatusOf({
				row: { ...timing, lastActiveAt: new Date(NOW.getTime() - ONLINE_WINDOW_MS - 1) },
				now: NOW,
			}),
		).toBe('idle');
	});

	it('lets revocation outrank logout and expiry', () => {
		expect(
			sessionStatusOf({
				row: { ...timing, logoutAt: NOW, revokedAt: NOW, expiresAt: new Date(0) },
				now: NOW,
			}),
		).toBe('revoked');
	});

	it('distinguishes a signed-out session from an expired one', () => {
		expect(sessionStatusOf({ row: { ...timing, logoutAt: NOW }, now: NOW })).toBe('ended');
		expect(sessionStatusOf({ row: { ...timing, expiresAt: NOW }, now: NOW })).toBe('expired');
	});
});
