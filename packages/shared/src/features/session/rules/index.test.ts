import { describe, expect, it } from 'vitest';
import { isActiveSessionStatus, isOnlineAt } from './index';
import { ONLINE_WINDOW_MS } from '../constants';
import type { SessionStatus } from '../types';

const NOW = Date.UTC(2026, 11, 21, 12, 0, 0);

describe('isOnlineAt', () => {
	it('treats a missing timestamp as offline', () => {
		expect(isOnlineAt({ lastActiveAt: null, now: NOW })).toBe(false);
	});

	it('keeps a session online up to the window edge', () => {
		expect(isOnlineAt({ lastActiveAt: new Date(NOW - ONLINE_WINDOW_MS), now: NOW })).toBe(true);
		expect(isOnlineAt({ lastActiveAt: new Date(NOW - ONLINE_WINDOW_MS - 1), now: NOW })).toBe(
			false,
		);
	});
});

describe('isActiveSessionStatus', () => {
	it('counts both running states as active', () => {
		const expected: Record<SessionStatus, boolean> = {
			online: true,
			idle: true,
			ended: false,
			revoked: false,
			expired: false,
		};

		for (const [status, active] of Object.entries(expected)) {
			expect(isActiveSessionStatus(status as SessionStatus)).toBe(active);
		}
	});
});
