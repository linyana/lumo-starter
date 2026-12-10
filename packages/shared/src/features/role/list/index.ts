import { z } from 'zod';
import { NAME_MAX } from '../../../common/field';
import { paginationSchema, sortOrderSchema } from '../../../common/pagination';

export const listRolesQuerySchema = paginationSchema.extend({
	search: z.string().trim().max(120, { error: 'Search must be at most 120 characters' }).optional(),
	name: z
		.string()
		.trim()
		.max(NAME_MAX, { error: `Name must be at most ${NAME_MAX} characters` })
		.optional(),
	sort: z.enum(['name', 'key']).optional(),
	order: sortOrderSchema.optional(),
});
