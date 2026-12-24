import { Injectable } from '@nestjs/common';
import type { AccessGrant, RoleRef } from '@lumo/shared';
import type { OrmSource } from '../../common/db/db.service.js';
import { DbService } from '../../common/db/db.service.js';
import { required } from '../../common/db/required/index.js';
import type { ResolvedPrincipal } from '../../common/types/index.js';
import { permissionsOf, toRoleRef } from '../roles/mapper/index.js';

type AssignedRole = {
	key: string;
	name: string;
	permissions: { permissionKey: string }[];
};

const grantFrom = (roles: readonly AssignedRole[]): AccessGrant => ({
	roles: roles.map(toRoleRef),
	permissions: permissionsOf(roles),
});

const rolesOf = async ({ client, membershipId }: { client: OrmSource; membershipId: string }) => {
	const assignments = await client.orm.public.RoleAssignment.where({ membershipId })
		.include('role', (role) =>
			role
				.select('key', 'name')
				.include('permissions', (permissions) => permissions.select('permissionKey')),
		)
		.all();

	return assignments.map((assignment) => required(assignment.role));
};

@Injectable()
export class AuthorizationService {
	constructor(private readonly db: DbService) {}

	async resolvePrincipal({
		userId,
		workspaceId,
	}: {
		userId: string;
		workspaceId: string;
	}): Promise<ResolvedPrincipal | null> {
		const membership = await this.db.orm.public.Membership.whereUnique({ userId, workspaceId })
			.include('user', (user) =>
				user.select('id', 'email', 'username', 'avatar', 'createdAt', 'lastActiveAt'),
			)
			.include('assignments', (assignments) =>
				assignments.include('role', (role) =>
					role
						.select('key', 'name')
						.include('permissions', (permissions) => permissions.select('permissionKey')),
				),
			)
			.first();

		if (!membership) return null;

		const grant = grantFrom(membership.assignments.map((assignment) => required(assignment.role)));

		return {
			...required(membership.user),
			workspaceId,
			membershipId: membership.id,
			roles: [...grant.roles],
			permissions: [...grant.permissions],
		};
	}

	async grantOf({ membershipId }: { membershipId: string }): Promise<AccessGrant> {
		return grantFrom(await rolesOf({ client: this.db, membershipId }));
	}

	async roleRefsOf({ membershipId }: { membershipId: string }): Promise<RoleRef[]> {
		const grant = await this.grantOf({ membershipId });
		return [...grant.roles];
	}
}
