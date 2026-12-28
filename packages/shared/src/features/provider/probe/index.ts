import { z } from 'zod';
import { providerApiKeySchema, providerBaseUrlSchema } from '../create';
import { providerProtocolSchema } from '../row';

export const providerProbeSchema = z.object({
	protocol: providerProtocolSchema.default('chat'),
	baseUrl: providerBaseUrlSchema,
	apiKey: providerApiKeySchema.optional(),
});

export const providerModelCandidateSchema = z.object({
	id: z.string(),
	name: z.string().optional(),
});

export const providerModelsSchema = z.object({
	models: z.array(providerModelCandidateSchema),
});

export const providerVerifySchema = z.object({
	ok: z.literal(true),
	modelCount: z.number().int(),
});

export const providerTestSchema = providerProbeSchema.extend({
	models: z.array(z.string().trim().min(1)).min(1).max(50),
});

export const providerTestResultSchema = z.object({
	modelId: z.string(),
	ok: z.boolean(),
	message: z.string().optional(),
	ms: z.number().int().optional(),
});

export const providerTestResultsSchema = z.object({
	results: z.array(providerTestResultSchema),
});
