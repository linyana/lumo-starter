import { z } from 'zod';
import { paginationSchema, sortOrderSchema } from '../../../common/pagination';
import { PROVIDER_VENDOR_MAX } from '../constants';
import { providerProtocolSchema } from '../row';

export const listProvidersQuerySchema = paginationSchema.extend({
	search: z.string().trim().max(120, { error: 'Search must be at most 120 characters' }).optional(),
	vendor: z
		.string()
		.trim()
		.max(PROVIDER_VENDOR_MAX, {
			error: `Vendor must be at most ${PROVIDER_VENDOR_MAX} characters`,
		})
		.optional(),
	protocol: providerProtocolSchema.optional(),
	sort: z.enum(['name', 'createdAt']).optional(),
	order: sortOrderSchema.optional(),
});
