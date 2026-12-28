import type { Permission, Role as WireRole, RoleRef } from '@lumo/shared';
import type { ResultType } from '@prisma/orm-postgres/components/runtime';
import type { Db } from '../../../common/db/db.service.js';
import type { Plain } from '../../../common/db/plain/index.js';
import { decodePermissions } from '../../../common/db/codec/index.js';

export const roleRefRow = (role: Pick<Db['orm']['public']['Role'], 'select'>) =>
	role.select('key', 'name');

export type RoleRefRow = Plain<ResultType<ReturnType<typeof roleRefRow>>>;

export const toRoleRef = (row: RoleRefRow): RoleRef => ({ key: row.key, name: row.name });

export const permissionRow = (permission: Pick<Db['orm']['public']['RolePermission'], 'select'>) =>
	permission.select('permissionKey');

export type PermissionRow = ResultType<ReturnType<typeof permissionRow>>;

export const roleRow = (role: Pick<Db['orm']['public']['Role'], 'select'>) =>
	role
		.select('id', 'key', 'name', 'description', 'system')
		.include('permissions', permissionRow);

export type RoleRow = Plain<ResultType<ReturnType<typeof roleRow>>>;

/** Holding several roles holds what each of them carries: one definition, many callers. */
export const permissionsOf = (
	roles: readonly { permissions: readonly { permissionKey: string }[] }[],
): Permission[] =>
	decodePermissions(roles.flatMap((role) => role.permissions.map((row) => row.permissionKey)));

export const toWireRole = (row: RoleRow): WireRole => ({
	id: row.id,
	key: row.key,
	name: row.name,
	description: row.description ?? '',
	system: row.system,
	permissions: permissionsOf([row]),
});
