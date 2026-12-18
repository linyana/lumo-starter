import { z } from 'zod';
import { paginationSchema } from '../../../common/pagination';
import { AUDIT_ACTIONS } from '../constants';

export const listAuditQuerySchema = paginationSchema.extend({
	action: z.enum(AUDIT_ACTIONS).optional(),
	targetId: z.uuid({ error: 'Not a valid target id' }).optional(),
});
