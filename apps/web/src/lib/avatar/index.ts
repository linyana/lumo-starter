import { Avatar, Style } from '@dicebear/core';
import landscape from '@dicebear/styles/landscape.json' with { type: 'json' };
import lorelei from '@dicebear/styles/lorelei.json' with { type: 'json' };
import micah from '@dicebear/styles/micah.json' with { type: 'json' };
import notionists from '@dicebear/styles/notionists.json' with { type: 'json' };
import openPeeps from '@dicebear/styles/open-peeps.json' with { type: 'json' };
import personas from '@dicebear/styles/personas.json' with { type: 'json' };
import planets from '@dicebear/styles/planets.json' with { type: 'json' };
import thumbs from '@dicebear/styles/thumbs.json' with { type: 'json' };
import waves from '@dicebear/styles/waves.json' with { type: 'json' };
import {
	AVATAR_STYLES,
	avatarDescriptorOf,
	parseAvatarDescriptor,
	USER_AVATAR_STYLES,
	WORKSPACE_AVATAR_STYLES,
	type AvatarStyle,
} from '@lumo/shared';

export { AVATAR_STYLES, USER_AVATAR_STYLES, WORKSPACE_AVATAR_STYLES };
export type { AvatarStyle };

type Renderer = Style<unknown>;

const RENDERERS: Record<AvatarStyle, Renderer> = {
	landscape: new Style(landscape),
	lorelei: new Style(lorelei),
	micah: new Style(micah),
	notionists: new Style(notionists),
	'open-peeps': new Style(openPeeps),
	personas: new Style(personas),
	planets: new Style(planets),
	thumbs: new Style(thumbs),
	waves: new Style(waves),
};

const LIGHT_BACKGROUNDS = [
	'dbeafe',
	'e0f2fe',
	'cffafe',
	'ccfbf1',
	'd1fae5',
	'dcfce7',
	'ecfccb',
	'fef9c3',
	'fef08a',
	'fde68a',
	'ffedd5',
	'fed7aa',
	'fee2e2',
	'fecaca',
	'fce7f3',
	'fbcfe8',
	'fae8ff',
	'ede9fe',
	'ddd6fe',
	'e0e7ff',
	'e2e8f0',
	'f5f5f4',
];

const DARK_BACKGROUNDS = [
	'000000',
	'0a0a0a',
	'141414',
	'1c1f27',
	'27272a',
	'111827',
	'0f2336',
	'17233f',
	'002a2e',
	'012e3a',
	'0b3533',
	'1d1a2a',
	'23244a',
	'2c1c45',
	'361b34',
	'052e16',
	'450a0a',
	'2e1065',
];

// Styles that draw their own scene (stars, waves, thumbs) keep the palettes they
// ship with, which assume contrast against the background; the rest are ink
// drawings that need a light ground.
const BACKGROUNDS_BY_STYLE: Record<AvatarStyle, readonly string[]> = {
	landscape: LIGHT_BACKGROUNDS,
	lorelei: LIGHT_BACKGROUNDS,
	micah: LIGHT_BACKGROUNDS,
	notionists: LIGHT_BACKGROUNDS,
	'open-peeps': LIGHT_BACKGROUNDS,
	personas: LIGHT_BACKGROUNDS,
	planets: [...DARK_BACKGROUNDS, ...LIGHT_BACKGROUNDS],
	thumbs: [
		'0a5b83',
		'1c799f',
		'69d2e7',
		'f1f4dc',
		'f88c49',
		'000000',
		'27272a',
		'4d7c0f',
		'b45309',
		'7e22ce',
	],
	waves: [
		'0369a1',
		'047857',
		'0f766e',
		'1d4ed8',
		'1e293b',
		'4338ca',
		'6d28d9',
		'a21caf',
		'b45309',
		'be123c',
		'be185d',
		'c2410c',
		'000000',
		'111827',
		'052e16',
	],
};

const cache = new Map<string, string>();

export const avatarImageUrl = (descriptor: string | undefined): string | undefined => {
	if (descriptor === undefined) return undefined;

	const parsed = parseAvatarDescriptor(descriptor);
	if (parsed === null) return undefined;

	const key = avatarDescriptorOf(parsed);
	const cached = cache.get(key);
	if (cached !== undefined) return cached;

	const url = new Avatar(RENDERERS[parsed.style], {
		backgroundColor: BACKGROUNDS_BY_STYLE[parsed.style],
		seed: parsed.seed,
	}).toDataUri();

	cache.set(key, url);
	return url;
};

export const avatarPresets = ({
	style,
	batch,
	count = 15,
}: {
	style: AvatarStyle;
	batch: string;
	count?: number;
}): string[] =>
	Array.from({ length: count }, (_, index) =>
		avatarDescriptorOf({ style, seed: `${batch}-${index}` }),
	);
