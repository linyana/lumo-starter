import { createProviderModelSchema } from '../create';

export const updateProviderModelSchema = createProviderModelSchema
	.omit({ modelId: true })
	.partial();
