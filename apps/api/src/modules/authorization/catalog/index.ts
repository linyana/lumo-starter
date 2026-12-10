import {
	entryOf,
	PERMISSION_KEYS,
	SYSTEM_ROLES,
	SYSTEM_ROLE_META,
	SYSTEM_ROLE_PERMISSIONS,
	type Permission,
	type SystemRole,
} from '@lumo/shared';
import type { DbClient, Queryable } from '../../../common/db/prisma.service.js';

/**
 * Composite verbs the catalog no longer carries. A workspace's own roles still hold them, and the
 * delete below would cascade those rows away, so each holder keeps what it had under the finer keys.
 */
const REPLACED_PERMISSIONS: Record<string, readonly Permission[]> = {
	'member:write': ['member:create', 'member:update'],
	'role:write': ['role:create', 'role:update', 'role:delete'],
};

const upliftReplacedPermissions = async ({ tx }: { tx: Queryable }): Promise<void> => {
	for (const [replaced, replacements] of Object.entries(REPLACED_PERMISSIONS)) {
		const holders = await tx.orm.public.RolePermission.where({ permissionKey: replaced })
			.select('roleId')
			.all();

		if (holders.length === 0) continue;

		await tx.orm.public.RolePermission.createAndCount(
			holders.flatMap(({ roleId }) =>
				replacements.map((permissionKey) => ({ roleId, permissionKey })),
			),
			{ onConflict: 'skip' },
		);
	}
};

const singleSystemRole = async ({ tx, key }: { tx: Queryable; key: SystemRole }) => {
	const found = await tx.orm.public.Role.where({ key, system: true })
		.select('id')
		.orderBy((role) => role.createdAt.asc())
		.all();

	const [keep, ...duplicates] = found;

	if (duplicates.length > 0) {
		await tx.orm.public.Role.where((role) =>
			role.id.in(duplicates.map((duplicate) => duplicate.id)),
		).deleteAndCount();
	}

	return (
		keep ?? (await tx.orm.public.Role.create({ key, name: SYSTEM_ROLE_META[key], system: true }))
	);
};

export const syncAuthorizationCatalog = async ({ client }: { client: DbClient }): Promise<void> => {
	await client.transaction(async (tx) => {
		for (const key of PERMISSION_KEYS) {
			const { label, hint } = entryOf(key);
			const description = `${label} — ${hint}`;

			await tx.orm.public.Permission.upsert({
				create: { key, description },
				update: { description },
				conflictOn: { key },
			});
		}

		await upliftReplacedPermissions({ tx });

		await tx.orm.public.Permission.where((permission) =>
			permission.key.notIn([...PERMISSION_KEYS]),
		).deleteAndCount();

		await tx.orm.public.Role.where({ system: true })
			.where((role) => role.key.notIn([...SYSTEM_ROLES]))
			.deleteAndCount();

		for (const key of SYSTEM_ROLES) {
			const role = await singleSystemRole({ tx, key });

			await tx.orm.public.Role.whereUnique({ id: role.id }).update({
				name: SYSTEM_ROLE_META[key],
			});

			await tx.orm.public.RolePermission.where({ roleId: role.id }).deleteAndCount();

			await tx.orm.public.RolePermission.createAndCount(
				SYSTEM_ROLE_PERMISSIONS[key].map((permissionKey) => ({
					roleId: role.id,
					permissionKey,
				})),
			);
		}
	});
};
