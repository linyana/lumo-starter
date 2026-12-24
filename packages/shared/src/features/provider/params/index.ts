import { z } from 'zod';

export const providerParamsSchema = z.object({
	id: z.uuid({ error: 'Not a valid provider id' }),
});
