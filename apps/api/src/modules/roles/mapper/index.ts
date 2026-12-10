import type { Permission, Role as WireRole, RoleRef } from '@lumo/shared';
import { decodePermissions } from '../../../common/db/codec/index.js';

export const roleRefFields = ['key', 'name'] as const;

export type RoleRefRow = { key: string; name: string };

export const toRoleRef = (row: RoleRefRow): RoleRef => ({ key: row.key, name: row.name });

export const roleWireFields = ['id', 'key', 'name', 'description', 'system'] as const;

export const permissionFields = ['permissionKey'] as const;

export type RoleWireRow = {
	id: string;
	key: string;
	name: string;
	description: string | null;
	system: boolean;
	permissions: { permissionKey: string }[];
};

export const toWireRole = (row: RoleWireRow): WireRole => {
	const permissions: Permission[] = decodePermissions(
		row.permissions.map((entry) => entry.permissionKey),
	);

	return {
		id: row.id,
		key: row.key,
		name: row.name,
		description: row.description ?? '',
		system: row.system,
		permissions,
	};
};
