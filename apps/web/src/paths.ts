/**
 * Every path this app builds or routes to, spelled once. Routes, the nav and the pages all read
 * from here, so a renamed page is one edit instead of a hunt through strings.
 */
export const paths = {
	overview: 'overview',
	settings: 'settings',
	profile: 'settings/profile',
	general: 'settings/general',
	preference: 'settings/preference',
	members: 'settings/members',
	roles: 'settings/roles',
	roleCreate: 'settings/roles/new',
	audit: 'settings/audit',
} as const;
