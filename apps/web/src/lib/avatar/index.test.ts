import { parseAvatarDescriptor } from '@lumo/shared';
import { describe, expect, it } from 'vitest';
import { avatarImageUrl, avatarPresets } from './index';

describe('avatar images', () => {
	it('renders a descriptor as an inline svg', () => {
		const url = avatarImageUrl('notionists:ada');

		expect(url?.startsWith('data:image/svg+xml')).toBe(true);
	});

	it('renders a workspace descriptor as an inline svg', () => {
		const url = avatarImageUrl('landscape:acme');

		expect(url?.startsWith('data:image/svg+xml')).toBe(true);
	});

	it('returns undefined for a descriptor outside the presets', () => {
		expect(avatarImageUrl('shapes:ada')).toBeUndefined();
		expect(avatarImageUrl(undefined)).toBeUndefined();
	});

	it('lists the same presets for the same batch', () => {
		const presets = avatarPresets({ batch: 'batch', style: 'notionists' });

		expect(presets).toHaveLength(15);
		expect(avatarPresets({ batch: 'batch', style: 'notionists' })).toEqual(presets);
		expect(parseAvatarDescriptor(presets[0]!)?.style).toBe('notionists');
	});
});
