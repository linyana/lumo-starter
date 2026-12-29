import { z } from 'zod';
import { nameSchema } from '../../../common/field';
import { providerApiKeySchema, providerBaseUrlSchema, providerVendorSchema } from '../create';
import { createProviderModelSchema, providerModelCandidateSchema } from '../model';
import { providerProtocolSchema } from '../row';

export const updateProviderSchema = z.object({
	name: nameSchema.optional(),
	vendor: providerVendorSchema.nullable().optional(),
	baseUrl: providerBaseUrlSchema.nullable().optional(),
	protocol: providerProtocolSchema.optional(),
	apiKey: providerApiKeySchema.nullable().optional(),
	enabled: z.boolean().optional(),
	catalog: z.array(providerModelCandidateSchema).optional(),
	models: z.array(createProviderModelSchema).optional(),
});
