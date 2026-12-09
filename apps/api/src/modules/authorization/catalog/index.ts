import {
	entryOf,
	PERMISSION_KEYS,
	SYSTEM_ROLES,
	SYSTEM_ROLE_META,
	SYSTEM_ROLE_PERMISSIONS,
	type Permission,
	type SystemRole,
} from '@lumo/shared';
import type { Prisma, PrismaClient } from '../../../generated/prisma/client.js';

/**
 * Composite verbs the catalog no longer carries. A workspace's own roles still hold them, and the
 * delete below would cascade those rows away, so each holder keeps what it had under the finer keys.
 */
const REPLACED_PERMISSIONS: Record<string, readonly Permission[]> = {
	'member:write': ['member:create', 'member:update'],
	'role:write': ['role:create', 'role:update', 'role:delete'],
};

const upliftReplacedPermissions = async ({
	tx,
}: {
	tx: Prisma.TransactionClient;
}): Promise<void> => {
	for (const [replaced, replacements] of Object.entries(REPLACED_PERMISSIONS)) {
		const holders = await tx.rolePermission.findMany({
			where: { permissionKey: replaced },
			select: { roleId: true },
		});

		if (holders.length === 0) continue;

		await tx.rolePermission.createMany({
			data: holders.flatMap(({ roleId }) =>
				replacements.map((permissionKey) => ({ roleId, permissionKey })),
			),
			skipDuplicates: true,
		});
	}
};

const singleSystemRole = async ({
	tx,
	key,
}: {
	tx: Prisma.TransactionClient;
	key: SystemRole;
}): Promise<{ id: string }> => {
	const found = await tx.role.findMany({
		where: { key, system: true },
		orderBy: { createdAt: 'asc' },
		select: { id: true },
	});

	const [keep, ...duplicates] = found;

	if (duplicates.length > 0) {
		await tx.role.deleteMany({ where: { id: { in: duplicates.map((role) => role.id) } } });
	}

	return (
		keep ??
		(await tx.role.create({
			data: { key, name: SYSTEM_ROLE_META[key], system: true },
			select: { id: true },
		}))
	);
};

export const syncAuthorizationCatalog = async ({ db }: { db: PrismaClient }): Promise<void> => {
	await db.$transaction(async (tx) => {
		for (const key of PERMISSION_KEYS) {
			const { label, hint } = entryOf(key);

			await tx.permission.upsert({
				where: { key },
				update: { description: `${label} — ${hint}` },
				create: { key, description: `${label} — ${hint}` },
			});
		}

		await upliftReplacedPermissions({ tx });
		await tx.permission.deleteMany({ where: { key: { notIn: [...PERMISSION_KEYS] } } });

		await tx.role.deleteMany({ where: { system: true, key: { notIn: [...SYSTEM_ROLES] } } });

		for (const key of SYSTEM_ROLES) {
			const role = await singleSystemRole({ tx, key });

			await tx.role.update({ where: { id: role.id }, data: { name: SYSTEM_ROLE_META[key] } });
			await tx.rolePermission.deleteMany({ where: { roleId: role.id } });
			await tx.rolePermission.createMany({
				data: SYSTEM_ROLE_PERMISSIONS[key].map((permissionKey) => ({
					roleId: role.id,
					permissionKey,
				})),
			});
		}
	});
};
