import { and, or } from '@prisma/orm-postgres/orm-client';
import type { OrmSource, RawSource } from '../../../common/db/db.service.js';
import { AppException } from '../../../common/errors/app.exception.js';

type AssignmentClient = OrmSource & RawSource;

export type ResolvedRole = {
	id: string;
	key: string;
	name: string;
	permissions: { permissionKey: string }[];
};

/** The one place that says which roles a workspace may see: its own, plus the ones from code. */
export const visibleRoles = ({ client, workspaceId }: { client: OrmSource; workspaceId: string }) =>
	client.orm.public.Role.where((role) =>
		or(role.system.eq(true), role.workspaceId.eq(workspaceId)),
	);

export const rolesByKey = async ({
	client,
	workspaceId,
	keys,
}: {
	client: OrmSource;
	workspaceId: string;
	keys: readonly string[];
}): Promise<ResolvedRole[]> => {
	const wanted = [...new Set(keys)];

	const rows = await visibleRoles({ client, workspaceId })
		.where((role) => role.key.in(wanted))
		.include('permissions', (permissions) => permissions.select('permissionKey'))
		.all();

	if (rows.length !== wanted.length)
		throw new AppException({
			code: 'VALIDATION_FAILED',
			message: 'One of those roles does not exist in this workspace',
		});

	return rows;
};

export const roleByKey = async ({
	client,
	workspaceId,
	key,
}: {
	client: OrmSource;
	workspaceId: string;
	key: string;
}): Promise<ResolvedRole> => {
	const [role] = await rolesByKey({ client, workspaceId, keys: [key] });

	if (!role)
		throw new AppException({
			code: 'INTERNAL',
			message:
				'The role catalog is missing a system role — restart the API, which syncs it on boot',
		});

	return role;
};

const assertAssignable = async ({
	client,
	membershipId,
	roleIds,
}: {
	client: AssignmentClient;
	membershipId: string;
	roleIds: readonly string[];
}): Promise<void> => {
	const membership = await client.orm.public.Membership.whereUnique({ id: membershipId })
		.select('workspaceId')
		.first();

	if (!membership) throw new AppException('NOT_FOUND');

	const { total } = await visibleRoles({ client, workspaceId: membership.workspaceId })
		.where((role) => role.id.in([...roleIds]))
		.aggregate((aggregate) => ({ total: aggregate.count() }));

	if (total !== roleIds.length)
		throw new AppException({
			code: 'VALIDATION_FAILED',
			message: 'A role cannot be assigned outside the workspace that owns it',
		});
};

export const replaceAssignments = async ({
	client,
	membershipId,
	roleIds,
}: {
	client: AssignmentClient;
	membershipId: string;
	roleIds: readonly string[];
}): Promise<void> => {
	const wanted = [...new Set(roleIds)];

	if (wanted.length > 0) await assertAssignable({ client, membershipId, roleIds: wanted });

	await client.orm.public.RoleAssignment.where({ membershipId }).deleteAll();

	if (wanted.length === 0) return;

	await client.orm.public.RoleAssignment.createAndCount(
		wanted.map((roleId) => ({ membershipId, roleId })),
	);
};

export const lockWorkspace = async ({
	client,
	workspaceId,
}: {
	client: RawSource;
	workspaceId: string;
}): Promise<void> => {
	const workspaces = client.sql.public.workspaces;
	const lock = client.raw
		.sql`SELECT "id" FROM "workspaces" WHERE "id" = ${workspaceId}::uuid FOR UPDATE`
		.returnsRow({ id: workspaces.columns.id })
		.build();

	await client.query(lock);
};

export const ownersLeft = async ({
	client,
	workspaceId,
	excludingMembershipId,
}: {
	client: OrmSource;
	workspaceId: string;
	excludingMembershipId?: string;
}): Promise<number> => {
	const held = client.orm.public.Membership.where({ workspaceId }).where((membership) =>
		membership.assignments.some((assignment) =>
			assignment.role.some((role) => and(role.key.eq('OWNER'), role.system.eq(true))),
		),
	);

	const { total } = await (
		excludingMembershipId === undefined
			? held
			: held.where((membership) => membership.id.neq(excludingMembershipId))
	).aggregate((aggregate) => ({ total: aggregate.count() }));

	return total;
};
