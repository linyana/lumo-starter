import type { z } from 'zod';
import type { providerParamsSchema } from './index';

export type ProviderParams = z.infer<typeof providerParamsSchema>;
