import {
	AVATAR_SEED_ALPHABET,
	AVATAR_SEED_MAX,
	AVATAR_SEED_MIN,
	AVATAR_STYLES,
} from '../constants';
import type { AvatarDescriptor, AvatarStyle } from '../types';

const SEPARATOR = ':';

const SEED_PATTERN = new RegExp(`^[A-Za-z0-9_-]{${AVATAR_SEED_MIN},${AVATAR_SEED_MAX}}$`);

export const isAvatarStyle = (value: string): value is AvatarStyle =>
	(AVATAR_STYLES as readonly string[]).includes(value);

export const parseAvatarDescriptor = (value: string): AvatarDescriptor | null => {
	const cut = value.indexOf(SEPARATOR);
	if (cut <= 0) return null;

	const style = value.slice(0, cut);
	const seed = value.slice(cut + SEPARATOR.length);

	if (!isAvatarStyle(style) || !SEED_PATTERN.test(seed)) return null;

	return { style, seed };
};

export const avatarDescriptorOf = ({ style, seed }: AvatarDescriptor): string =>
	`${style}${SEPARATOR}${seed}`;

const hashOf = (value: string): number => {
	let hash = 0x811c9dc5;

	for (let index = 0; index < value.length; index += 1) {
		hash ^= value.charCodeAt(index);
		hash = Math.imul(hash, 0x01000193) >>> 0;
	}

	return hash;
};

const randomIndex = (bound: number): number => {
	const buffer = new Uint32Array(1);
	crypto.getRandomValues(buffer);
	return (buffer[0] ?? 0) % bound;
};

export const randomAvatarSeed = (): string => {
	let seed = '';

	for (let index = 0; index < 12; index += 1) {
		seed += AVATAR_SEED_ALPHABET[randomIndex(AVATAR_SEED_ALPHABET.length)];
	}

	return seed;
};

export const randomAvatarDescriptor = ({
	style,
	styles = AVATAR_STYLES,
}: {
	style?: AvatarStyle;
	styles?: readonly AvatarStyle[];
} = {}): string =>
	avatarDescriptorOf({
		style: style ?? styles[randomIndex(styles.length)]!,
		seed: randomAvatarSeed(),
	});

/**
 * Deterministic stand-in for rows stored before avatars were kept: the same key always maps to the
 * same style and seed, so a user's picture never changes from one request to the next.
 */
export const defaultAvatarDescriptor = ({
	key,
	style,
	styles = AVATAR_STYLES,
}: {
	key: string;
	style?: AvatarStyle;
	styles?: readonly AvatarStyle[];
}): string => {
	const picked = style ?? styles[hashOf(key) % styles.length]!;
	const cleaned = key.replaceAll(/[^A-Za-z0-9_-]/g, '').slice(0, AVATAR_SEED_MAX);
	const seed = SEED_PATTERN.test(cleaned) ? cleaned : `seed${hashOf(key)}`;

	return avatarDescriptorOf({ style: picked, seed });
};
