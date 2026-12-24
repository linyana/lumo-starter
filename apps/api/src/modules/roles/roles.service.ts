import { Injectable } from '@nestjs/common';
import type {
	CreateRoleInput,
	ListRolesQuery,
	Paginated,
	Permission,
	Role as WireRole,
	UpdateRoleInput,
} from '@lumo/shared';
import { all, and, or } from '@prisma/orm-postgres/orm-client';
import { DbService } from '../../common/db/db.service.js';
import type { Db, OrmSource, Queryable } from '../../common/db/db.service.js';
import { AppException } from '../../common/errors/app.exception.js';
import { paginate } from '../../common/pagination/index.js';
import type { AuthPrincipal } from '../../common/types/index.js';
import { AuditService } from '../audit/audit.service.js';
import { AssignmentGuard } from './assignments/guard.js';
import { visibleRoles } from './assignments/index.js';
import { freeKeyOf } from './key/index.js';
import {
	permissionFields,
	permissionsOf,
	roleWireFields,
	toWireRole,
	type RoleWireRow,
} from './mapper/index.js';

const roleView = ({ client, workspaceId }: { client: OrmSource; workspaceId: string }) =>
	visibleRoles({ client, workspaceId })
		.select(...roleWireFields)
		.include('permissions', (permissions) => permissions.select(...permissionFields));

/** The audit trail and the API speak the same shape, so one cannot drift from the other. */
const snapshot = (role: WireRole): Record<string, unknown> => ({
	key: role.key,
	name: role.name,
	description: role.description,
	permissions: role.permissions,
});

const nullable = (value: string): string | null => (value.trim() === '' ? null : value);

const addPermissions = async ({
	tx,
	roleId,
	permissions,
}: {
	tx: Queryable;
	roleId: string;
	permissions: readonly Permission[];
}): Promise<void> => {
	if (permissions.length === 0) return;

	await tx.orm.public.RolePermission.createAndCount(
		permissions.map((permissionKey) => ({ roleId, permissionKey })),
	);
};

@Injectable()
export class RolesService {
	constructor(
		private readonly db: DbService,
		private readonly audit: AuditService,
		private readonly guard: AssignmentGuard,
	) {}

	async list({
		query,
		workspaceId,
	}: {
		query: ListRolesQuery;
		workspaceId: string;
	}): Promise<Paginated<WireRole>> {
		const search = query.search;
		const name = query.name;
		const sortField = query.sort;
		const descending = query.order === 'desc';

		const rolesIn = (client: Db) =>
			roleView({ client, workspaceId }).where((role) =>
				and(
					name === undefined ? all() : role.name.ilike(`%${name}%`),
					search === undefined
						? all()
						: or(role.name.ilike(`%${search}%`), role.key.ilike(`%${search}%`)),
				),
			);

		const page = await paginate<RoleWireRow>({
			db: this.db,
			query,
			find: ({ client, window }) => {
				const collection = rolesIn(client).limit(window.limit).offset(window.offset);

				if (sortField === 'name') {
					return descending
						? collection.orderBy((role) => role.name.desc()).all()
						: collection.orderBy((role) => role.name.asc()).all();
				}

				if (sortField === 'key') {
					return descending
						? collection.orderBy((role) => role.key.desc()).all()
						: collection.orderBy((role) => role.key.asc()).all();
				}

				return collection
					.orderBy([(role) => role.workspaceId.asc({ nulls: 'first' }), (role) => role.key.asc()])
					.all();
			},
			count: ({ client }) =>
				rolesIn(client)
					.aggregate((aggregate) => ({ total: aggregate.count() }))
					.then(({ total }) => total),
		});

		return { ...page, items: page.items.map(toWireRole) };
	}

	async findById({ workspaceId, id }: { workspaceId: string; id: string }): Promise<WireRole> {
		const row = await roleView({ client: this.db, workspaceId })
			.where((role) => role.id.eq(id))
			.first();

		if (!row) throw new AppException('NOT_FOUND');

		return toWireRole(row);
	}

	async create({
		principal,
		input,
	}: {
		principal: AuthPrincipal;
		input: CreateRoleInput;
	}): Promise<WireRole> {
		this.guard.assertCanGrantPermissions({ principal, permissions: input.permissions });

		const key = await this.freeKey({ workspaceId: principal.workspaceId, name: input.name });

		const row = await this.db.transaction(async (tx) => {
			const created = await tx.orm.public.Role.create({
				key,
				name: input.name,
				description: nullable(input.description),
				system: false,
				workspaceId: principal.workspaceId,
			});

			await addPermissions({ tx, roleId: created.id, permissions: input.permissions });

			const written = await roleView({ client: tx, workspaceId: principal.workspaceId })
				.whereUnique({ id: created.id })
				.firstOrThrow();

			await this.audit.record({
				client: tx,
				principal,
				action: 'role.created',
				targetType: 'role',
				targetId: written.id,
				after: snapshot(toWireRole(written)),
			});

			return written;
		});

		return toWireRole(row);
	}

	async update({
		principal,
		id,
		input,
	}: {
		principal: AuthPrincipal;
		id: string;
		input: UpdateRoleInput;
	}): Promise<WireRole> {
		const existing = await this.editableRole({ principal, id });

		if (input.permissions !== undefined)
			this.guard.assertCanGrantPermissions({ principal, permissions: input.permissions });

		const row = await this.db.transaction(async (tx) => {
			if (input.permissions !== undefined) {
				await tx.orm.public.RolePermission.where({ roleId: existing.id }).deleteAndCount();
				await addPermissions({ tx, roleId: existing.id, permissions: input.permissions });
			}

			if (input.name !== undefined || input.description !== undefined)
				await tx.orm.public.Role.whereUnique({ id: existing.id }).update({
					name: input.name ?? existing.name,
					description:
						input.description === undefined ? existing.description : nullable(input.description),
				});

			const written = await roleView({ client: tx, workspaceId: principal.workspaceId })
				.whereUnique({ id: existing.id })
				.firstOrThrow();

			await this.audit.record({
				client: tx,
				principal,
				action: 'role.updated',
				targetType: 'role',
				targetId: written.id,
				before: snapshot(toWireRole(existing)),
				after: snapshot(toWireRole(written)),
			});

			return written;
		});

		return toWireRole(row);
	}

	async remove({ principal, id }: { principal: AuthPrincipal; id: string }): Promise<void> {
		const existing = await this.editableRole({ principal, id });

		await this.db.transaction(async (tx) => {
			await tx.orm.public.Role.whereUnique({ id: existing.id }).delete();

			await this.audit.record({
				client: tx,
				principal,
				action: 'role.deleted',
				targetType: 'role',
				targetId: existing.id,
				before: snapshot(toWireRole(existing)),
			});
		});
	}

	/** A role this workspace may write: visible here, custom, and not above the principal. */
	private async editableRole({ principal, id }: { principal: AuthPrincipal; id: string }) {
		const role = await visibleRoles({ client: this.db, workspaceId: principal.workspaceId })
			.where((row) => row.id.eq(id))
			.select('id', 'key', 'name', 'description', 'system')
			.include('permissions', (permissions) => permissions.select(...permissionFields))
			.first();

		if (!role) throw new AppException('NOT_FOUND');
		if (role.system)
			throw new AppException({
				code: 'FORBIDDEN',
				message: 'That role belongs to the code and cannot be edited',
			});

		this.guard.assertCanManage({
			principal,
			permissions: permissionsOf([role]),
			target: 'that role',
		});

		return role;
	}

	private async freeKey({
		workspaceId,
		name,
	}: {
		workspaceId: string;
		name: string;
	}): Promise<string> {
		const taken = await visibleRoles({ client: this.db, workspaceId }).select('key').all();

		return freeKeyOf({ name, taken: new Set(taken.map((role) => role.key)) });
	}
}
