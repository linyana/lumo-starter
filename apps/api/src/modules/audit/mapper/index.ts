import { auditActionSchema, type AuditAction, type AuditEvent } from '@lumo/shared';
import type { ResultType } from '@prisma/orm-postgres/components/runtime';
import type { Db } from '../../../common/db/db.service.js';
import type { Plain } from '../../../common/db/plain/index.js';

export const auditRow = (event: Pick<Db['orm']['public']['AuditEvent'], 'select'>) =>
	event.select(
		'id',
		'action',
		'targetType',
		'targetId',
		'actorUserId',
		'actorEmail',
		'before',
		'after',
		'createdAt',
	);

export type AuditRow = Plain<ResultType<ReturnType<typeof auditRow>>>;

export const toWireAuditEvent = (row: AuditRow): AuditEvent => ({
	id: row.id,
	action: auditActionSchema.parse(row.action) as AuditAction,
	targetType: row.targetType,
	targetId: row.targetId,
	actorUserId: row.actorUserId,
	actorEmail: row.actorEmail,
	before: row.before,
	after: row.after,
	createdAt: row.createdAt.toISOString(),
});
