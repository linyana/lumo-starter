import { z } from 'zod';

export const sessionParamsSchema = z.object({
	id: z.uuid({ error: 'Not a valid session id' }),
});
