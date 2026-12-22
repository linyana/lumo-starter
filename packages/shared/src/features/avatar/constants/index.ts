export const USER_AVATAR_STYLES = [
	'lorelei',
	'notionists',
	'open-peeps',
	'personas',
	'micah',
] as const;

export const DEFAULT_USER_AVATAR_STYLE = 'lorelei' as const;

export const WORKSPACE_AVATAR_STYLES = ['landscape', 'planets', 'thumbs', 'waves'] as const;

export const AVATAR_STYLES = [...USER_AVATAR_STYLES, ...WORKSPACE_AVATAR_STYLES] as const;

export const AVATAR_SEED_MIN = 1;
export const AVATAR_SEED_MAX = 48;
export const AVATAR_DESCRIPTOR_MAX = 96;

export const AVATAR_SEED_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
