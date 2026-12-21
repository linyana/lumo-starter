import type { z } from 'zod';
import type { createWorkspaceSchema } from './index';

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;
