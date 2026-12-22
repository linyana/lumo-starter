import { z } from 'zod';
import { paginationSchema } from '../../../common/pagination';

export const listProvidersQuerySchema = paginationSchema.extend({
	search: z.string().trim().max(120, { error: 'Search must be at most 120 characters' }).optional(),
});
