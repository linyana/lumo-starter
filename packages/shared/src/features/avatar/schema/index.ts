import { z } from 'zod';
import {
	AVATAR_DESCRIPTOR_MAX,
	AVATAR_STYLES,
	USER_AVATAR_STYLES,
	WORKSPACE_AVATAR_STYLES,
} from '../constants';
import { parseAvatarDescriptor } from '../rules';
import type { AvatarStyle } from '../types';

const descriptorSchemaFor = (styles: readonly AvatarStyle[]) =>
	z
		.string({ error: 'Avatar is required' })
		.trim()
		.max(AVATAR_DESCRIPTOR_MAX, {
			error: `Avatar must be at most ${AVATAR_DESCRIPTOR_MAX} characters`,
		})
		.refine(
			(value) => {
				const parsed = parseAvatarDescriptor(value);
				return parsed !== null && styles.includes(parsed.style);
			},
			{ error: 'Choose one of the preset avatars' },
		);

export const avatarDescriptorSchema = descriptorSchemaFor(AVATAR_STYLES);

export const userAvatarDescriptorSchema = descriptorSchemaFor(USER_AVATAR_STYLES);

export const workspaceAvatarDescriptorSchema = descriptorSchemaFor(WORKSPACE_AVATAR_STYLES);
