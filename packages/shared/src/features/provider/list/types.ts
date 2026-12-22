import type { z } from 'zod';
import type { listProvidersQuerySchema } from '.';

export type ListProvidersQuery = z.infer<typeof listProvidersQuerySchema>;
