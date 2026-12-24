import type { z } from 'zod';
import type { providerModelSchema } from './index';

export type ProviderModel = z.infer<typeof providerModelSchema>;
