import type { z } from 'zod';
import type { workspaceParamsSchema } from './index';

export type WorkspaceParams = z.infer<typeof workspaceParamsSchema>;
