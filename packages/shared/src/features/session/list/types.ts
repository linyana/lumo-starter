import type { z } from 'zod';
import type { listSessionsQuerySchema } from './index';

export type ListSessionsQuery = z.infer<typeof listSessionsQuerySchema>;
