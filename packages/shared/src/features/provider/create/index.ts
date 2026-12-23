import { z } from 'zod';
import { nameSchema } from '../../../common';

export const createProviderSchema = z.object({
	name: nameSchema,
});
