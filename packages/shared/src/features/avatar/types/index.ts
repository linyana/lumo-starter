import type { AVATAR_STYLES } from '../constants';

export type AvatarStyle = (typeof AVATAR_STYLES)[number];

export type AvatarDescriptor = {
	style: AvatarStyle;
	seed: string;
};
