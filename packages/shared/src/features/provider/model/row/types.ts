import type { z } from 'zod';
import type { providerModelCandidateSchema, providerModelSchema } from './index';

export type ProviderModel = z.infer<typeof providerModelSchema>;

export type ProviderModelCandidate = z.infer<typeof providerModelCandidateSchema>;
