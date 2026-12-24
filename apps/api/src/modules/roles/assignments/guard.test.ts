import { describe, expect, it } from 'vitest';
import type { Permission } from '@lumo/shared';
import type { AuthPrincipal } from '../../../common/types/index.js';
import { AppException } from '../../../common/errors/app.exception.js';
import type { ResolvedRole } from './index.js';
import { AssignmentGuard } from './guard.js';

const principalHolding = (permissions: Permission[]): AuthPrincipal => ({
	id: 'user-1',
	email: 'manager@lumo.dev',
	workspaceId: 'workspace-1',
	membershipId: 'membership-1',
	sessionId: 'session-1',
	roles: [{ key: 'MANAGER', name: 'Manager' }],
	permissions,
});

const role = (key: string, permissions: Permission[]): ResolvedRole => ({
	id: `role-${key}`,
	key,
	name: key,
	permissions: permissions.map((permissionKey) => ({ permissionKey })),
});

type AssignClient = Parameters<AssignmentGuard['assertCanAssign']>[0]['client'];
type GrantClient = Parameters<AssignmentGuard['heldBy']>[0]['client'];

/** Only what `lockWorkspace` and `ownersLeft` touch, stubbed down to the one answer they need. */
const clientWithOwners = (owners: number): AssignClient => {
	const membership = {
		where: () => membership,
		aggregate: () => Promise.resolve({ total: owners }),
	};

	return {
		orm: { public: { Membership: membership } },
		raw: { sql: () => ({ returnsRow: () => ({ build: () => ({}) }) }) },
		sql: { public: { workspaces: { columns: { id: 'pg/uuid@1' } } } },
		query: () => Promise.resolve([]),
	} as unknown as AssignClient;
};

describe('AssignmentGuard.assertCanGrantPermissions', () => {
	const guard = new AssignmentGuard();

	it('lets a principal hand over what it already holds', () => {
		expect(() =>
			guard.assertCanGrantPermissions({
				principal: principalHolding(['member:read', 'member:update']),
				permissions: ['member:read'],
			}),
		).not.toThrow();
	});

	it('stops a principal from minting permissions it does not hold', () => {
		expect(() =>
			guard.assertCanGrantPermissions({
				principal: principalHolding(['member:read']),
				permissions: ['member:read', 'role:update'],
			}),
		).toThrow(/cannot grant permissions you do not hold: role:update/);
	});
});

describe('AssignmentGuard.assertCanManage', () => {
	const guard = new AssignmentGuard();

	it('lets a principal change a subject that carries no more than it does', () => {
		expect(() =>
			guard.assertCanManage({
				principal: principalHolding(['member:read', 'member:update']),
				permissions: ['member:read'],
				target: 'that member',
			}),
		).not.toThrow();
	});

	it('stops a principal from touching a subject that outranks it', () => {
		try {
			guard.assertCanManage({
				principal: principalHolding(['member:read', 'member:update']),
				permissions: ['member:read', 'member:update', 'audit:read'],
				target: 'that member',
			});
			throw new Error('expected a refusal');
		} catch (error) {
			expect(error).toBeInstanceOf(AppException);
			expect((error as AppException).code).toBe('FORBIDDEN');
			expect((error as AppException).message).toMatch(/cannot manage that member/);
			expect((error as AppException).message).toMatch(/audit:read/);
		}
	});
});

describe('AssignmentGuard.heldBy', () => {
	it('expands a membership through its roles', async () => {
		const client = {
			orm: {
				public: {
					RoleAssignment: {
						where: () => ({
							include: () => ({
								all: () =>
									Promise.resolve([
										{ role: { permissions: [{ permissionKey: 'member:read' }] } },
										{ role: { permissions: [{ permissionKey: 'audit:read' }] } },
									]),
							}),
						}),
					},
				},
			},
		} as unknown as GrantClient;

		const permissions = await new AssignmentGuard().heldBy({
			client,
			membershipId: 'membership-1',
		});

		expect([...permissions].sort()).toEqual(['audit:read', 'member:read']);
	});
});

describe('AssignmentGuard.assertCanAssign', () => {
	const guard = new AssignmentGuard();
	const manager = principalHolding(['member:read', 'member:update', 'role:update']);

	it('refuses a subject that carries a permission the principal lacks', async () => {
		await expect(
			guard.assertCanAssign({
				principal: manager,
				membership: {
					id: 'membership-2',
					roles: [{ key: 'OWNER', name: 'Owner' }],
					permissions: ['audit:read', 'member:read'],
				},
				next: [role('MEMBER', ['member:read'])],
				client: clientWithOwners(2),
			}),
		).rejects.toThrow(/cannot manage that member/);
	});

	it('refuses to strip the last owner', async () => {
		const owner = principalHolding(['member:read', 'member:update', 'role:update', 'audit:read']);

		await expect(
			guard.assertCanAssign({
				principal: owner,
				membership: {
					id: 'membership-2',
					roles: [{ key: 'OWNER', name: 'Owner' }],
					permissions: ['member:read', 'audit:read'],
				},
				next: [role('MEMBER', ['member:read'])],
				client: clientWithOwners(0),
			}),
		).rejects.toThrow(/only owner/);
	});

	it('refuses to hand over a permission the principal lacks', async () => {
		await expect(
			guard.assertCanAssign({
				principal: manager,
				membership: { id: 'membership-2', roles: [], permissions: [] },
				next: [role('ADMIN', ['member:read', 'audit:read'])],
				client: clientWithOwners(2),
			}),
		).rejects.toThrow(/cannot grant permissions you do not hold: audit:read/);
	});

	it('accepts an assignment the principal fully covers', async () => {
		await expect(
			guard.assertCanAssign({
				principal: manager,
				membership: { id: 'membership-2', roles: [], permissions: [] },
				next: [role('EDITOR', ['member:read'])],
				client: clientWithOwners(2),
			}),
		).resolves.toBeUndefined();
	});
});
