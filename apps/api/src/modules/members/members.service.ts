import { Injectable } from '@nestjs/common';
import {
	BASE_ROLE_KEY,
	DEFAULT_USER_AVATAR_STYLE,
	randomAvatarDescriptor,
	SYSTEM_ROLE_META,
	type CreateMemberInput,
	type ListMembersQuery,
	type Member as WireMember,
	type Paginated,
	type RoleRef,
	type UpdateMemberInput,
} from '@lumo/shared';
import { all, and, or } from '@prisma/orm-postgres/orm-client';
import argon2 from 'argon2';
import { DbService } from '../../common/db/db.service.js';
import type { OrmSource } from '../../common/db/db.service.js';
import { required } from '../../common/db/required/index.js';
import { assertUserFieldFree } from '../../common/db/unique/index.js';
import { AppException } from '../../common/errors/app.exception.js';
import { paginate } from '../../common/pagination/index.js';
import type { AuthPrincipal } from '../../common/types/index.js';
import { AuditService } from '../audit/audit.service.js';
import { AssignmentGuard } from '../roles/assignments/guard.js';
import {
	lockWorkspace,
	ownersLeft,
	replaceAssignments,
	rolesByKey,
	visibleRoles,
} from '../roles/assignments/index.js';
import { permissionsOf, roleRefFields, toRoleRef } from '../roles/mapper/index.js';
import { MEMBER_CSV_HEADER, memberCsvLine } from './csv/index.js';
import { memberWireFields, toWireMember } from './mapper/index.js';

type MembershipRow = {
	id: string;
	userId: string;
	user: {
		id: string;
		email: string;
		username: string;
		avatar: string | null;
		createdAt: Date;
		lastActiveAt: Date | null;
	} | null;
	assignments: { role: { key: string; name: string } | null }[];
};

const toWireMemberRow = (row: MembershipRow): WireMember =>
	toWireMember({
		row: required(row.user),
		roles: row.assignments.map((assignment) => toRoleRef(required(assignment.role))),
	});

const memberView = (client: OrmSource) =>
	client.orm.public.Membership.include('user', (user) => user.select(...memberWireFields)).include(
		'assignments',
		(assignments) => assignments.include('role', (role) => role.select(...roleRefFields)),
	);

const membersIn = ({
	client,
	principal,
	search,
	email,
}: {
	client: OrmSource;
	principal: AuthPrincipal
	search?: string;
	email?: string;
}) =>
	memberView(client)
		.where({ workspaceId: principal.workspaceId })
		.where((membership) =>
			membership.user.some((user) =>
				and(
					email === undefined ? all() : user.email.ilike(`%${email}%`),
					search === undefined
						? all()
						: or(user.email.ilike(`%${search}%`), user.username.ilike(`%${search}%`)),
				),
			),
		);

@Injectable()
export class MembersService {
	constructor(
		private readonly db: DbService,
		private readonly audit: AuditService,
		private readonly guard: AssignmentGuard,
	) {}

	async list({
		query,
		principal,
	}: {
		query: ListMembersQuery;
		principal: AuthPrincipal;
	}): Promise<Paginated<WireMember>> {
		const search = query.search;
		const email = query.email;
		const sortField = query.sort ?? 'createdAt';
		const descending = (query.order ?? 'desc') === 'desc';

		const page = await paginate<MembershipRow>({
			db: this.db,
			query,
			find: ({ client, window }) => {
				const collection = membersIn({ client, principal, search, email })
					.limit(window.limit)
					.offset(window.offset);

				if (sortField === 'createdAt') {
					return descending
						? collection.orderBy((row) => row.createdAt.desc()).all()
						: collection.orderBy((row) => row.createdAt.asc()).all();
				}

				if (sortField === 'email') {
					return descending
						? collection.orderBy((row) => row.user.email.desc()).all()
						: collection.orderBy((row) => row.user.email.asc()).all();
				}

				return descending
					? collection.orderBy((row) => row.user.username.desc()).all()
					: collection.orderBy((row) => row.user.username.asc()).all();
			},
			count: ({ client }) =>
				membersIn({ client, principal, search, email })
					.aggregate((aggregate) => ({ total: aggregate.count() }))
					.then(({ total }) => total),
		});

		return { ...page, items: page.items.map(toWireMemberRow) };
	}

	/**
	 * One query for the whole filtered set, written to the caller row by row. Paging here would cost
	 * a round trip per page, keep the last page's connection busy while the client waits, and hold
	 * the entire set in memory before a single byte left the process.
	 */
	async *exportCsv({
		query,
		principal,
	}: {
		query: ListMembersQuery;
		principal: AuthPrincipal;
	}): AsyncGenerator<string> {
		yield MEMBER_CSV_HEADER;

		const rows = membersIn({
			client: this.db,
			principal,
			search: query.search,
			email: query.email,
		})
			.orderBy((row) => row.createdAt.desc())
			.all();

		for await (const row of rows) yield memberCsvLine(toWireMemberRow(row));
	}

	async getById({ id, principal }: { id: string; principal: AuthPrincipal }): Promise<WireMember> {
		const membership = await memberView(this.db).whereUnique({ userId: id, workspaceId: principal.workspaceId }).first();
		if (!membership) throw new AppException('NOT_FOUND');
		return toWireMemberRow(membership);
	}

	async assignableRoles({ principal }: { principal: AuthPrincipal }): Promise<RoleRef[]> {
		const rows = await visibleRoles({ client: this.db, workspaceId: principal.workspaceId })
			.orderBy((role) => role.key.asc())
			.select('key', 'name', 'system')
			.include('permissions', (permissions) => permissions.select('permissionKey'))
			.all();

		const canRead = canReadRoles(principal);

		return rows
			.sort(
				(left, right) =>
					Number(right.system) - Number(left.system) || left.key.localeCompare(right.key),
			)
			.filter((role) => canRead || role.key === BASE_ROLE_KEY)
			.filter((role) =>
				this.guard.covers({
					principal,
					permissions: permissionsOf([role]),
				}),
			)
			.map(toRoleRef);
	}

	async create({
		principal,
		input,
	}: {
		principal: AuthPrincipal;
		input: CreateMemberInput;
	}): Promise<WireMember> {
		await assertUserFieldFree({ db: this.db, field: 'email', value: input.email });
		await assertUserFieldFree({ db: this.db, field: 'username', value: input.username });

		const roles = await rolesByKey({
			client: this.db,
			workspaceId: principal.workspaceId,
			keys: this.assignableKeys({ principal, roles: input.roles }),
		});

		this.guard.assertCanGrantPermissions({
			principal,
			permissions: permissionsOf(roles),
		});

		const passwordHash = await argon2.hash(input.password);

		const membership = await this.db.transaction(async (tx) => {
			const user = await tx.orm.public.User.create({
				email: input.email,
				username: input.username,
				passwordHash,
				avatar: randomAvatarDescriptor({ style: DEFAULT_USER_AVATAR_STYLE }),
			});

			const created = await tx.orm.public.Membership.create({
				userId: user.id,
				workspaceId: principal.workspaceId,
			});

			await replaceAssignments({
				client: tx,
				membershipId: created.id,
				roleIds: roles.map((role) => role.id),
			});

			await this.audit.record({
				client: tx,
				principal,
				action: 'member.added',
				targetType: 'membership',
				targetId: created.id,
				after: { user: user.email, roles: roles.map((role) => role.key).sort() },
			});

			return memberView(tx).whereUnique({ id: created.id }).firstOrThrow();
		});

		return toWireMemberRow(membership);
	}

	async update({
		principal,
		id,
		input,
	}: {
		principal: AuthPrincipal;
		id: string;
		input: UpdateMemberInput;
	}): Promise<WireMember> {
		const membership = await memberView(this.db)
			.whereUnique({ userId: id, workspaceId: principal.workspaceId })
			.first();

		if (!membership) throw new AppException('NOT_FOUND');

		const current = toWireMemberRow(membership);

		if (input.email !== current.email)
			await assertUserFieldFree({ db: this.db, field: 'email', value: input.email });
		if (input.username !== current.username)
			await assertUserFieldFree({ db: this.db, field: 'username', value: input.username });

		const updated = await this.db.transaction(async (tx) => {
			await lockWorkspace({ client: tx, workspaceId: principal.workspaceId });

			const fresh = await memberView(tx).whereUnique({ id: membership.id }).firstOrThrow();
			const held = toWireMemberRow(fresh).roles;

			const next =
				input.roles === undefined
					? null
					: await rolesByKey({
							client: tx,
							workspaceId: principal.workspaceId,
							keys: this.assignableKeys({ principal, roles: input.roles }),
						});

			if (next !== null) {
				await this.guard.assertCanAssign({
					principal,
					membership: {
						id: membership.id,
						roles: held,
						permissions: await this.guard.heldBy({
							client: tx,
							membershipId: membership.id,
						}),
					},
					next,
					client: tx,
				});
			}

			await tx.orm.public.User.whereUnique({ id }).update({
				email: input.email,
				username: input.username,
			});

			if (next === null) return memberView(tx).whereUnique({ id: membership.id }).firstOrThrow();

			await replaceAssignments({
				client: tx,
				membershipId: membership.id,
				roleIds: next.map((role) => role.id),
			});

			const before = held.map((role) => role.key).sort();
			const after = next.map((role) => role.key).sort();

			if (before.join(',') !== after.join(',')) {
				await this.audit.record({
					client: tx,
					principal,
					action: 'member.roles_changed',
					targetType: 'membership',
					targetId: membership.id,
					before: { user: current.email, roles: before },
					after: { user: current.email, roles: after },
				});
			}

			return memberView(tx).whereUnique({ id: membership.id }).firstOrThrow();
		});

		return toWireMemberRow(updated);
	}

	async remove({ principal, id }: { principal: AuthPrincipal; id: string }): Promise<void> {
		await this.removeMany({ principal, ids: [id] });
	}

	async removeMany({
		principal,
		ids,
	}: {
		principal: AuthPrincipal;
		ids: readonly string[];
	}): Promise<void> {
		const userIds = [...new Set(ids)];

		await this.db.transaction(async (client) => {
			await lockWorkspace({ client, workspaceId: principal.workspaceId });

			const memberships = await client.orm.public.Membership.where({
				workspaceId: principal.workspaceId,
			})
				.where((membership) => membership.userId.in(userIds))
				.select('id', 'userId')
				.include('user', (user) => user.select('email'))
				.include('assignments', (assignments) =>
					assignments.include('role', (role) =>
						role
							.select('key')
							.include('permissions', (permissions) => permissions.select('permissionKey')),
					),
				)
				.all();

			if (memberships.length !== userIds.length) throw new AppException('NOT_FOUND');

			const rolesOfMember = (membership: (typeof memberships)[number]) =>
				membership.assignments.map((assignment) => required(assignment.role));

			for (const membership of memberships) {
				this.guard.assertCanManage({
					principal,
					permissions: permissionsOf(rolesOfMember(membership)),
					target: 'those members',
				});
			}

			const owners = memberships.filter((membership) =>
				rolesOfMember(membership).some((role) => role.key === 'OWNER'),
			);

			if (owners.length > 0) {
				const left = await ownersLeft({ client, workspaceId: principal.workspaceId });

				if (left - owners.length < 1) {
					const self = owners.some((membership) => membership.userId === principal.id);

					throw new AppException({
						code: 'FORBIDDEN',
						message: self
							? 'You are the only owner here, so you cannot remove yourself. Give someone else Owner first.'
							: 'That is the only owner here. Give someone else Owner first, then they can be removed.',
					});
				}
			}

			await client.orm.public.Membership.where({ workspaceId: principal.workspaceId })
				.where((membership) => membership.userId.in(userIds))
				.deleteAndCount();

			for (const membership of memberships) {
				await this.audit.record({
					client,
					principal,
					action: 'member.removed',
					targetType: 'membership',
					targetId: membership.id,
					before: {
						user: required(membership.user).email,
						roles: rolesOfMember(membership)
							.map((role) => role.key)
							.sort(),
					},
				});
			}
		});
	}

	private assignableKeys({
		principal,
		roles,
	}: {
		principal: AuthPrincipal;
		roles?: readonly string[];
	}): string[] {
		const keys = roles === undefined || roles.length === 0 ? [BASE_ROLE_KEY] : [...roles];

		if (canReadRoles(principal)) return keys;

		const beyond = keys.filter((key) => key !== BASE_ROLE_KEY);
		if (beyond.length === 0) return keys;

		throw new AppException({
			code: 'FORBIDDEN',
			message: `You cannot assign ${beyond.join(', ')}: you cannot read the role list, so only ${SYSTEM_ROLE_META[BASE_ROLE_KEY]} can be handed out`,
		});
	}
}

const canReadRoles = (principal: AuthPrincipal): boolean =>
	principal.permissions.includes('role:read');
