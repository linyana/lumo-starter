import { z } from 'zod';
import { paginationSchema, sortOrderSchema } from '../../../common/pagination';
import { sessionStatusSchema } from '../row';

export const listSessionsQuerySchema = paginationSchema.extend({
	search: z.string().trim().max(120, { error: 'Search must be at most 120 characters' }).optional(),
	userId: z.uuid({ error: 'Not a valid member id' }).optional(),
	status: sessionStatusSchema.optional(),
	sort: z.enum(['loginAt', 'lastActiveAt']).optional(),
	order: sortOrderSchema.optional(),
});
