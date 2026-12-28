import type { Permission, PermissionEntry } from '../types';

export const PERMISSION_RESOURCES = [
	{ key: 'workspace', label: 'Workspace', hint: 'Its name and appearance' },
	{ key: 'member', label: 'Members', hint: 'Who can sign in to this workspace' },
	{ key: 'role', label: 'Roles', hint: 'Named sets of permissions' },
	{ key: 'audit', label: 'Audit log', hint: 'Every privilege change, appended' },
	{ key: 'session', label: 'Login records', hint: 'Who signed in and who is online' },
	{ key: 'provider', label: 'AI Providers', hint: 'Models the workspace can talk to' },
] as const;

/** Only a grouping: a column says where a capability is filed, never what holding it implies. */
export const PERMISSION_GROUPS = [
	{ key: 'read', label: 'View' },
	{ key: 'create', label: 'Create' },
	{ key: 'update', label: 'Edit' },
	{ key: 'delete', label: 'Delete' },
] as const;

export const PERMISSION_KEYS = [
	'workspace:update',
	'member:read',
	'member:export',
	'member:create',
	'member:update',
	'member:delete',
	'role:read',
	'role:create',
	'role:update',
	'role:delete',
	'audit:read',
	'session:read',
	'session:revoke',
	'provider:read',
	'provider:create',
	'provider:update',
] as const;

/**
 * `group` files a capability under a column; `parent` is the only relation that means anything —
 * holding a child grants what it refines, and never the other way round.
 */
export const PERMISSION_CATALOG = {
	'workspace:update': {
		group: 'update',
		label: 'Edit workspace',
		hint: 'Change its name and avatar',
	},
	'member:read': { group: 'read', label: 'View members', hint: 'See who belongs here' },
	'member:export': {
		group: 'read',
		label: 'Export members',
		hint: 'Download the list as CSV',
		parent: 'member:read',
	},
	'member:create': { group: 'create', label: 'Invite members', hint: 'Add someone new' },
	'member:update': {
		group: 'update',
		label: 'Edit members',
		hint: 'Change a member or what they hold',
	},
	'member:delete': { group: 'delete', label: 'Remove members', hint: 'Take their access away' },
	'role:read': { group: 'read', label: 'View roles', hint: 'See what each role carries' },
	'role:create': { group: 'create', label: 'Create roles', hint: 'Add a new set of permissions' },
	'role:update': { group: 'update', label: 'Edit roles', hint: 'Change what a role carries' },
	'role:delete': { group: 'delete', label: 'Remove roles', hint: 'Delete a set' },
	'audit:read': {
		group: 'read',
		label: 'Read the audit log',
		hint: 'See every privilege change',
	},
	'session:read': {
		group: 'read',
		label: 'View login records',
		hint: 'See who signed in and who is online',
	},
	'session:revoke': {
		group: 'delete',
		label: 'Sign out sessions',
		hint: 'End an active session',
	},
	'provider:read': {
		group: 'read',
		label: 'View AI Providers',
		hint: 'View AI Providers',
	},
	'provider:create': {
		group: 'create',
		label: 'Create AI Providers',
		hint: 'Add a provider to this workspace',
	},
	'provider:update': {
		group: 'update',
		label: 'Edit AI Providers',
		hint: 'Change a provider or switch it on and off',
	},
} satisfies Record<Permission, PermissionEntry>;
