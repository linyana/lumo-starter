import { Injectable } from '@nestjs/common';
import type {
	CreateRoleInput,
	ListRolesQuery,
	Paginated,
	Role as WireRole,
	UpdateRoleInput,
} from '@lumo/shared';
import { all, and, or } from '@prisma/orm-postgres/orm-client';
import { decodePermissions } from '../../common/db/codec/index.js';
import { DbService } from '../../common/db/db.service.js';
import type { Db, OrmSource } from '../../common/db/db.service.js';
import { AppException } from '../../common/errors/app.exception.js';
import { paginate } from '../../common/pagination/index.js';
import type { AuthActor } from '../../common/types/index.js';
import { AuditService } from '../audit/audit.service.js';
import { AssignmentGuard } from './assignments/guard.js';
import { permissionFields, roleWireFields, toWireRole, type RoleWireRow } from './mapper/index.js';

type RoleSnapshotRow = {
	key: string;
	name: string;
	description: string | null;
	permissions: { permissionKey: string }[];
};

const roleView = (client: OrmSource) =>
	client.orm.public.Role.select(...roleWireFields).include('permissions', (permissions) =>
		permissions.select(...permissionFields),
	);

const snapshot = (role: RoleSnapshotRow): Record<string, unknown> => ({
	key: role.key,
	name: role.name,
	description: role.description ?? '',
	permissions: decodePermissions(role.permissions.map((row) => row.permissionKey)),
});

const nullable = (value: string): string | null => (value.trim() === '' ? null : value);

const slugOf = (name: string): string => {
	const slug = name
		.normalize('NFKD')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 24);

	return slug.length >= 2 ? slug : 'role';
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
			roleView(client)
				.where((role) => or(role.system.eq(true), role.workspaceId.eq(workspaceId)))
				.where((role) =>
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
		const row = await roleView(this.db)
			.where((role) =>
				and(role.id.eq(id), or(role.system.eq(true), role.workspaceId.eq(workspaceId))),
			)
			.first();

		if (!row) throw new AppException('NOT_FOUND');

		return toWireRole(row);
	}

	async create({ actor, input }: { actor: AuthActor; input: CreateRoleInput }): Promise<WireRole> {
		this.guard.assertCanGrantPermissions({ actor, permissions: input.permissions });

		const key = await this.freeKey({ workspaceId: actor.workspaceId, name: input.name });

		const row = await this.db.transaction(async (tx) => {
			const created = await tx.orm.public.Role.create({
				key,
				name: input.name,
				description: nullable(input.description),
				system: false,
				workspaceId: actor.workspaceId,
			});

			if (input.permissions.length > 0)
				await tx.orm.public.RolePermission.createAndCount(
					input.permissions.map((permissionKey) => ({ roleId: created.id, permissionKey })),
				);

			const written = await roleView(tx).whereUnique({ id: created.id }).firstOrThrow();

			await this.audit.record({
				client: tx,
				actor,
				action: 'role.created',
				targetType: 'role',
				targetId: written.id,
				after: snapshot(written),
			});

			return written;
		});

		return toWireRole(row);
	}

	async update({
		actor,
		id,
		input,
	}: {
		actor: AuthActor;
		id: string;
		input: UpdateRoleInput;
	}): Promise<WireRole> {
		const existing = await this.editable({ workspaceId: actor.workspaceId, id });
		this.guard.assertCanManage({
			actor,
			permissions: decodePermissions(existing.permissions.map((row) => row.permissionKey)),
			target: 'that role',
		});
		this.guard.assertCanGrantPermissions({ actor, permissions: input.permissions });

		const row = await this.db.transaction(async (tx) => {
			await tx.orm.public.RolePermission.where({ roleId: existing.id }).deleteAndCount();

			await tx.orm.public.Role.whereUnique({ id: existing.id }).update({
				name: input.name,
				description: nullable(input.description),
			});

			if (input.permissions.length > 0)
				await tx.orm.public.RolePermission.createAndCount(
					input.permissions.map((permissionKey) => ({
						roleId: existing.id,
						permissionKey,
					})),
				);

			const written = await roleView(tx).whereUnique({ id: existing.id }).firstOrThrow();

			await this.audit.record({
				client: tx,
				actor,
				action: 'role.updated',
				targetType: 'role',
				targetId: written.id,
				before: snapshot(existing),
				after: snapshot(written),
			});

			return written;
		});

		return toWireRole(row);
	}

	async remove({ actor, id }: { actor: AuthActor; id: string }): Promise<void> {
		const existing = await this.editable({ workspaceId: actor.workspaceId, id });
		this.guard.assertCanManage({
			actor,
			permissions: decodePermissions(existing.permissions.map((row) => row.permissionKey)),
			target: 'that role',
		});

		await this.db.transaction(async (tx) => {
			await tx.orm.public.Role.whereUnique({ id: existing.id }).delete();

			await this.audit.record({
				client: tx,
				actor,
				action: 'role.deleted',
				targetType: 'role',
				targetId: existing.id,
				before: snapshot(existing),
			});
		});
	}

	private async editable({ workspaceId, id }: { workspaceId: string; id: string }) {
		const role = await this.db.orm.public.Role.where((row) =>
			and(row.id.eq(id), or(row.system.eq(true), row.workspaceId.eq(workspaceId))),
		)
			.select('id', 'key', 'name', 'description', 'system')
			.include('permissions', (permissions) => permissions.select(...permissionFields))
			.first();

		if (!role) throw new AppException('NOT_FOUND');
		if (role.system)
			throw new AppException({
				code: 'FORBIDDEN',
				message: 'That role belongs to the code and cannot be edited',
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
		const taken = await this.db.orm.public.Role.where((role) =>
			or(role.system.eq(true), role.workspaceId.eq(workspaceId)),
		)
			.select('key')
			.all();

		const keys = new Set<string>(taken.map((role) => role.key));
		const base = slugOf(name);

		for (let suffix = 1; suffix < 100; suffix += 1) {
			const candidate = suffix === 1 ? base : `${base.slice(0, 28)}-${suffix}`;
			if (!keys.has(candidate)) return candidate;
		}

		throw new AppException({
			code: 'CONFLICT',
			message: 'This workspace has too many roles with that name',
		});
	}
}
