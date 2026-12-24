import { Injectable } from '@nestjs/common';
import { effectivePermissions, type Permission, type RoleRef } from '@lumo/shared';
import type { OrmSource, Queryable } from '../../../common/db/db.service.js';
import { required } from '../../../common/db/required/index.js';
import { AppException } from '../../../common/errors/app.exception.js';
import type { AuthPrincipal } from '../../../common/types/index.js';
import { permissionsOf } from '../mapper/index.js';
import { lockWorkspace, ownersLeft, type ResolvedRole } from './index.js';

const holds = (roles: readonly { key: string }[], key: string): boolean =>
	roles.some((role) => role.key === key);

type GuardClient = Queryable;
type GrantClient = OrmSource;

const uncovered = ({
	principal,
	permissions,
}: {
	principal: AuthPrincipal;
	permissions: readonly Permission[];
}): Permission[] => {
	const held = new Set(effectivePermissions({ held: principal.permissions }));
	return [...new Set(permissions)].filter((permission) => !held.has(permission));
};

@Injectable()
export class AssignmentGuard {
	covers({
		principal,
		permissions,
	}: {
		principal: AuthPrincipal;
		permissions: readonly Permission[];
	}): boolean {
		return uncovered({ principal, permissions }).length === 0;
	}

	assertCanGrantPermissions({
		principal,
		permissions,
	}: {
		principal: AuthPrincipal;
		permissions: readonly Permission[];
	}): void {
		this.assertHolds({
			principal,
			permissions,
			refusal: (missing) => `You cannot grant permissions you do not hold: ${missing.join(', ')}`,
		});
	}

	assertCanManage({
		principal,
		permissions,
		target,
	}: {
		principal: AuthPrincipal;
		permissions: readonly Permission[];
		target: string;
	}): void {
		this.assertHolds({
			principal,
			permissions,
			refusal: (missing) =>
				`You cannot manage ${target} because it carries permissions you do not hold: ${missing.join(', ')}`,
		});
	}

	async heldBy({
		client,
		membershipId,
	}: {
		client: GrantClient;
		membershipId: string;
	}): Promise<Permission[]> {
		const assignments = await client.orm.public.RoleAssignment.where({ membershipId })
			.include('role', (role) =>
				role.include('permissions', (permissions) => permissions.select('permissionKey')),
			)
			.all();

		return permissionsOf(assignments.map((assignment) => required(assignment.role)));
	}

	async assertCanAssign({
		principal,
		membership,
		next,
		client,
	}: {
		principal: AuthPrincipal;
		membership: { id: string; roles: readonly RoleRef[]; permissions: readonly Permission[] };
		next: readonly ResolvedRole[];
		client: GuardClient;
	}): Promise<void> {
		this.assertCanManage({ principal, permissions: membership.permissions, target: 'that member' });

		const losing = holds(membership.roles, 'OWNER') && !holds(next, 'OWNER');

		if (losing) {
			await lockWorkspace({ client, workspaceId: principal.workspaceId });

			const left = await ownersLeft({
				client,
				workspaceId: principal.workspaceId,
				excludingMembershipId: membership.id,
			});

			if (left < 1)
				throw new AppException({
					code: 'FORBIDDEN',
					message:
						membership.id === principal.membershipId
							? 'You are the only owner here, so you cannot drop your own Owner role. Give someone else Owner first, then change yours.'
							: 'That is the only owner here. Give someone else Owner first, then this role can change.',
				});
		}

		this.assertCanGrantPermissions({ principal, permissions: permissionsOf(next) });
	}

	private assertHolds({
		principal,
		permissions,
		refusal,
	}: {
		principal: AuthPrincipal;
		permissions: readonly Permission[];
		refusal: (missing: Permission[]) => string;
	}): void {
		const missing = uncovered({ principal, permissions });

		if (missing.length === 0) return;

		throw new AppException({ code: 'FORBIDDEN', message: refusal(missing) });
	}
}
