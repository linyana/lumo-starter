import type { z } from 'zod';
import type { updateProviderModelSchema } from './index';

export type UpdateProviderModelInput = z.infer<typeof updateProviderModelSchema>;
