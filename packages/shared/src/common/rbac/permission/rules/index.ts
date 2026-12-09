import {
	PERMISSION_CATALOG,
	PERMISSION_GROUPS,
	PERMISSION_KEYS,
	PERMISSION_RESOURCES,
} from '../constants';
import type {
	Permission,
	PermissionEntry,
	PermissionGroup,
	PermissionResource,
	PermissionRow,
} from '../types';

type ParentOf = (permission: Permission) => Permission | undefined;

const upward = ({
	permission,
	parent,
}: {
	permission: Permission;
	parent: ParentOf;
}): Permission[] => {
	const refinement = parent(permission);
	return refinement === undefined
		? []
		: [refinement, ...upward({ permission: refinement, parent })];
};

export const resourceOf = (permission: Permission): PermissionResource =>
	permission.split(':')[0] as PermissionResource;

export const resourceMetaOf = (resource: PermissionResource) => {
	const found = PERMISSION_RESOURCES.find((entry) => entry.key === resource);
	if (found === undefined) throw new Error(`Unknown permission resource: ${resource}`);
	return found;
};

export const entryOf = (permission: Permission): PermissionEntry => PERMISSION_CATALOG[permission];

export const labelOf = (permission: Permission): string => entryOf(permission).label;

export const groupOf = (permission: Permission): PermissionGroup => entryOf(permission).group;

export const parentOf = (permission: Permission): Permission | undefined =>
	entryOf(permission).parent;

export const childrenOf = (permission: Permission): Permission[] =>
	PERMISSION_KEYS.filter((key) => parentOf(key) === permission);

export const ancestorsOf = (permission: Permission): Permission[] =>
	upward({ permission, parent: parentOf });

/** Upward only: holding what a permission refines never grants the refinement. */
export const expand = ({
	held,
	parent,
}: {
	held: readonly Permission[];
	parent: ParentOf;
}): Permission[] => [
	...new Set(held.flatMap((permission) => [permission, ...upward({ permission, parent })])),
];

export const effectivePermissions = ({ held }: { held: readonly Permission[] }): Permission[] =>
	expand({ held, parent: parentOf });

export const permissionTree = (): PermissionRow[] =>
	PERMISSION_RESOURCES.map((resource) => ({
		resource: resource.key,
		cells: PERMISSION_GROUPS.map((group) => ({
			group: group.key,
			roots: PERMISSION_KEYS.filter(
				(key) =>
					resourceOf(key) === resource.key &&
					groupOf(key) === group.key &&
					parentOf(key) === undefined,
			).map((key) => ({ permission: key, children: childrenOf(key) })),
		})),
	}));
