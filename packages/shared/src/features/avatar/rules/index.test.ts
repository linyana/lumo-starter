import { describe, expect, it } from 'vitest';
import { AVATAR_STYLES } from '../constants';
import {
	avatarDescriptorOf,
	defaultAvatarDescriptor,
	parseAvatarDescriptor,
	randomAvatarDescriptor,
} from './index';

describe('avatar descriptor', () => {
	it('round-trips a style and seed', () => {
		const descriptor = avatarDescriptorOf({ style: 'notionists', seed: 'ada-lovelace' });

		expect(parseAvatarDescriptor(descriptor)).toEqual({
			style: 'notionists',
			seed: 'ada-lovelace',
		});
	});

	it('rejects an unknown style, a bad seed or a missing separator', () => {
		expect(parseAvatarDescriptor('robots:abc')).toBeNull();
		expect(parseAvatarDescriptor('notionists:')).toBeNull();
		expect(parseAvatarDescriptor('notionists:not allowed')).toBeNull();
		expect(parseAvatarDescriptor('notionists')).toBeNull();
	});

	it('builds a random descriptor in a known style', () => {
		const parsed = parseAvatarDescriptor(randomAvatarDescriptor());

		expect(parsed).not.toBeNull();
		expect(AVATAR_STYLES).toContain(parsed?.style);
	});

	it('derives the same stand-in for the same key every time', () => {
		const first = defaultAvatarDescriptor({ key: 'member:mia' });

		expect(defaultAvatarDescriptor({ key: 'member:mia' })).toBe(first);
		expect(parseAvatarDescriptor(first)).not.toBeNull();
	});
});
