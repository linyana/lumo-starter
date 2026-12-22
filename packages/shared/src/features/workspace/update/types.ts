import type { z } from 'zod';
import type { updateWorkspaceSchema } from './index';

export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>;
