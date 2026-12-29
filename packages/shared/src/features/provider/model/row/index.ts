import { z } from 'zod';

export const providerModelCandidateSchema = z.object({
	id: z.string(),
	name: z.string().optional(),
});

export const providerModelSchema = z.object({
	id: z.string(),
	modelId: z.string(),
	name: z.string().nullable(),
	enabled: z.boolean(),
	contextWindow: z.number().int().nullable(),
	maxOutput: z.number().int().nullable(),
	inputPricePerMTok: z.string().nullable(),
	outputPricePerMTok: z.string().nullable(),
	cacheReadPricePerMTok: z.string().nullable(),
	cacheWritePricePerMTok: z.string().nullable(),
});
