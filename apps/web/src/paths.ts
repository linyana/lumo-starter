/**
 * Every path this app builds or routes to, spelled once. Routes, the nav and the pages all read
 * from here, so a renamed page is one edit instead of a hunt through strings.
 */
export const paths = {
	overview: 'overview',
	members: 'members',
	roles: 'roles',
	roleCreate: 'roles/new',
	settings: 'settings',
	profile: 'settings/profile',
	general: 'settings/general',
	preference: 'settings/preference',
	settingsMembers: 'settings/members',
	settingsRoles: 'settings/roles',
	settingsRoleCreate: 'settings/roles/new',
	audit: 'settings/audit',
	provider: 'settings/provider',
} as const;
