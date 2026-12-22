import { z } from 'zod';
import { workspaceAvatarDescriptorSchema } from '../../avatar';

export const workspaceSchema = z.object({
	id: z.string(),
	slug: z.string(),
	name: z.string(),
	avatar: workspaceAvatarDescriptorSchema,
});
