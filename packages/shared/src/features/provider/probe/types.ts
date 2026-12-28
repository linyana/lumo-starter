import type { z } from 'zod';
import type {
	providerModelCandidateSchema,
	providerModelsSchema,
	providerProbeSchema,
	providerTestResultSchema,
	providerTestResultsSchema,
	providerTestSchema,
	providerVerifySchema,
} from './index';

export type ProviderProbeInput = z.infer<typeof providerProbeSchema>;

export type ProviderModelCandidate = z.infer<typeof providerModelCandidateSchema>;

export type ProviderModelsResult = z.infer<typeof providerModelsSchema>;

export type ProviderVerifyResult = z.infer<typeof providerVerifySchema>;

export type ProviderTestInput = z.infer<typeof providerTestSchema>;

export type ProviderTestResult = z.infer<typeof providerTestResultSchema>;

export type ProviderTestResultsResult = z.infer<typeof providerTestResultsSchema>;
