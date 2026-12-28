import type { z } from 'zod';
import type {
	providerModelCandidateSchema,
	providerModelsSchema,
	providerProbeSchema,
	providerVerifySchema,
} from './index';

export type ProviderProbeInput = z.infer<typeof providerProbeSchema>;

export type ProviderModelCandidate = z.infer<typeof providerModelCandidateSchema>;

export type ProviderModelsResult = z.infer<typeof providerModelsSchema>;

export type ProviderVerifyResult = z.infer<typeof providerVerifySchema>;
