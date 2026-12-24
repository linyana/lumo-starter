import type { z } from 'zod';
import type { createProviderModelSchema, modelPriceSchema } from './index';

export type ModelPrice = z.infer<typeof modelPriceSchema>;

export type CreateProviderModelInput = z.infer<typeof createProviderModelSchema>;
