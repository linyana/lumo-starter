import type { z } from 'zod';
import type { sessionParamsSchema } from './index';

export type SessionParams = z.infer<typeof sessionParamsSchema>;
