import { z } from 'zod';

export const workspaceParamsSchema = z.object({
	id: z.uuid({ error: 'Not a valid workspace id' }),
});

export type { WorkspaceParams } from './types';
