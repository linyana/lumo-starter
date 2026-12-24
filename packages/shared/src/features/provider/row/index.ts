import { z } from 'zod';
import { nameSchema } from '../../../common';

export const providerSchema = z.object({
	id: z.string(),
	name: nameSchema,
});
