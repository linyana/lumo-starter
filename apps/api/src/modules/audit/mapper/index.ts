import { auditActionSchema, type AuditAction, type AuditEvent } from '@lumo/shared';

export const auditWireFields = [
	'id',
	'action',
	'targetType',
	'targetId',
	'actorUserId',
	'actorEmail',
	'before',
	'after',
	'createdAt',
] as const;

export type AuditWireRow = {
	id: string;
	action: string;
	targetType: string;
	targetId: string;
	actorUserId: string | null;
	actorEmail: string | null;
	before: unknown;
	after: unknown;
	createdAt: Date;
};

export const toWireAuditEvent = (row: AuditWireRow): AuditEvent => ({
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
