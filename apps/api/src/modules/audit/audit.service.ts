import { Injectable } from '@nestjs/common';
import type { AuditAction, AuditEvent, ListAuditQuery, Paginated } from '@lumo/shared';
import type { OrmSource } from '../../common/db/db.service.js';
import { DbService } from '../../common/db/db.service.js';
import { paginate } from '../../common/pagination/index.js';
import type { AuthPrincipal } from '../../common/types/index.js';
import { auditWireFields, toWireAuditEvent, type AuditWireRow } from './mapper/index.js';

type AuditWriter = OrmSource;

@Injectable()
export class AuditService {
	constructor(private readonly db: DbService) {}

	async record({
		principal,
		action,
		targetType,
		targetId,
		before,
		after,
		client,
	}: {
		principal: AuthPrincipal;
		action: AuditAction;
		targetType: string;
		targetId: string;
		before?: unknown;
		after?: unknown;
		client?: AuditWriter;
	}): Promise<void> {
		const writer: AuditWriter = client ?? this.db;

		await writer.orm.public.AuditEvent.create({
			workspaceId: principal.workspaceId,
			actorUserId: principal.id,
			actorEmail: principal.email,
			action,
			targetType,
			targetId,
			before: before === undefined ? undefined : (before as never),
			after: after === undefined ? undefined : (after as never),
		});
	}

	async list({
		workspaceId,
		query,
	}: {
		workspaceId: string;
		query: ListAuditQuery;
	}): Promise<Paginated<AuditEvent>> {
		const where: { workspaceId: string; action?: string; targetId?: string } = { workspaceId };
		if (query.action !== undefined) where.action = query.action;
		if (query.targetId !== undefined) where.targetId = query.targetId;

		const page = await paginate<AuditWireRow>({
			db: this.db,
			query,
			find: ({ client, window }) =>
				client.orm.public.AuditEvent.where(where)
					.orderBy((event) => event.createdAt.desc())
					.limit(window.limit)
					.offset(window.offset)
					.select(...auditWireFields)
					.all(),
			count: ({ client }) =>
				client.orm.public.AuditEvent.where(where)
					.aggregate((aggregate) => ({ total: aggregate.count() }))
					.then(({ total }) => total),
		});

		return { ...page, items: page.items.map(toWireAuditEvent) };
	}
}
