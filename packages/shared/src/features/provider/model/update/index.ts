import { createProviderModelSchema } from '../create';

/** Every field optional: a patch says what changed, and nothing it leaves out is rewritten. */
export const updateProviderModelSchema = createProviderModelSchema
	.omit({ modelId: true })
	.partial();
