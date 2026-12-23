import type { z } from 'zod';
import type { createProviderSchema } from './index';

export type CreateProviderInput = z.infer<typeof createProviderSchema>;
