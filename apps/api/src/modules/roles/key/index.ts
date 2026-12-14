import { AppException } from '../../../common/errors/app.exception.js';

const KEY_MAX = 32;
const SUFFIX_ROOM = KEY_MAX - 4;

/** A role's key is derived once, from its name, and never changes afterwards. */
export const slugOf = (name: string): string => {
	const slug = name
		.normalize('NFKD')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 24);

	return slug.length >= 2 ? slug : 'role';
};

/** The first key this workspace does not hold yet: the slug, then `-2`, `-3`, … */
export const freeKeyOf = ({
	name,
	taken,
}: {
	name: string;
	taken: ReadonlySet<string>;
}): string => {
	const base = slugOf(name);

	for (let suffix = 1; suffix < 100; suffix += 1) {
		const candidate = suffix === 1 ? base : `${base.slice(0, SUFFIX_ROOM)}-${suffix}`;
		if (!taken.has(candidate)) return candidate;
	}

	throw new AppException({
		code: 'CONFLICT',
		message: 'This workspace has too many roles with that name',
	});
};
