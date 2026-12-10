import { Injectable } from '@nestjs/common';
import type { AuditAction, AuditEvent, ListAuditQuery } from '@lumo/shared';
import type { OrmSource } from '../../common/db/prisma.service.js';
import { PrismaService } from '../../common/db/prisma.service.js';
import type { AuthActor } from '../../common/types/index.js';
import { auditWireFields, toWireAuditEvent } from './mapper/index.js';

type AuditWriter = OrmSource;

const DEFAULT_LIMIT = 50;

@Injectable()
export class AuditService {
	constructor(private readonly prisma: PrismaService) {}

	async record({
		actor,
		action,
		targetType,
		targetId,
		before,
		after,
		client,
	}: {
		actor: AuthActor;
		action: AuditAction;
		targetType: string;
		targetId: string;
		before?: unknown;
		after?: unknown;
		client?: AuditWriter;
	}): Promise<void> {
		const writer: AuditWriter = client ?? this.prisma;

		await writer.orm.public.AuditEvent.create({
			workspaceId: actor.workspaceId,
			actorUserId: actor.id,
			actorEmail: actor.email,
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
	}): Promise<AuditEvent[]> {
		const where: { workspaceId: string; action?: string; targetId?: string } = { workspaceId };
		if (query.action !== undefined) where.action = query.action;
		if (query.targetId !== undefined) where.targetId = query.targetId;

		const rows = await this.prisma.orm.public.AuditEvent.where(where)
			.orderBy((event) => event.createdAt.desc())
			.limit(query.limit ?? DEFAULT_LIMIT)
			.select(...auditWireFields)
			.all();

		return rows.map(toWireAuditEvent);
	}
}
