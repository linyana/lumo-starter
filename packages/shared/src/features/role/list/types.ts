import type { z } from 'zod';
import type { listRolesQuerySchema } from './index';

export type ListRolesQuery = z.infer<typeof listRolesQuerySchema>;
