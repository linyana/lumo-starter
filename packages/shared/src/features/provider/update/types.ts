import type { z } from 'zod';
import type { updateProviderSchema } from './index';

export type UpdateProviderInput = z.infer<typeof updateProviderSchema>;
