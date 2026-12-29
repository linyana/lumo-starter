import { z } from 'zod';
import { PROVIDER_PROTOCOLS } from '../constants';
import { providerModelCandidateSchema, providerModelSchema } from '../model';

export const providerProtocolSchema = z.enum(PROVIDER_PROTOCOLS);

export const providerSchema = z.object({
	id: z.string(),
	vendor: z.string().nullable(),
	slug: z.string(),
	name: z.string(),
	baseUrl: z.string().nullable(),
	protocol: providerProtocolSchema,
	apiKeyHint: z.string().nullable(),
	enabled: z.boolean(),
	catalog: z.array(providerModelCandidateSchema),
	models: z.array(providerModelSchema),
	modelCount: z.number().int(),
	catalogSyncedAt: z.iso.datetime().nullable(),
	createdAt: z.iso.datetime(),
});
