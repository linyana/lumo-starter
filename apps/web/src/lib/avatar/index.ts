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

const BACKGROUNDS = [
	'dbeafe',
	'fde68a',
	'fbcfe8',
	'bbf7d0',
	'ddd6fe',
	'fed7aa',
	'bfdbfe',
	'fecaca',
	'fef08a',
	'ccfbf1',
];

const cache = new Map<string, string>();

export const avatarImageUrl = (descriptor: string | undefined): string | undefined => {
	if (descriptor === undefined) return undefined;

	const parsed = parseAvatarDescriptor(descriptor);
	if (parsed === null) return undefined;

	const key = avatarDescriptorOf(parsed);
	const cached = cache.get(key);
	if (cached !== undefined) return cached;

	const url = new Avatar(RENDERERS[parsed.style], {
		backgroundColor: BACKGROUNDS,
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
