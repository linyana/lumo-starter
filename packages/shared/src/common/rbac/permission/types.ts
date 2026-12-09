import type { PERMISSION_GROUPS, PERMISSION_KEYS, PERMISSION_RESOURCES } from './constants';

export type Permission = (typeof PERMISSION_KEYS)[number];

export type PermissionGroup = (typeof PERMISSION_GROUPS)[number]['key'];

export type PermissionResource = (typeof PERMISSION_RESOURCES)[number]['key'];

export type PermissionEntry = {
	readonly label: string;
	readonly hint: string;
	readonly group: PermissionGroup;
	readonly parent?: Permission;
};

export type PermissionNode = {
	readonly permission: Permission;
	readonly children: readonly Permission[];
};

export type PermissionCell = {
	readonly group: PermissionGroup;
	readonly roots: readonly PermissionNode[];
};

export type PermissionRow = {
	readonly resource: PermissionResource;
	readonly cells: readonly PermissionCell[];
};
