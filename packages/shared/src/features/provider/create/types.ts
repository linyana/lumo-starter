import type { z } from 'zod';
import type { createProviderSchema, providerSlugSchema } from './index';

export type ProviderSlug = z.infer<typeof providerSlugSchema>;

export type CreateProviderInput = z.infer<typeof createProviderSchema>;
