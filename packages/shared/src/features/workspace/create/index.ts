import { z } from 'zod';
import { nameSchema } from '../../../common/field';
import { workspaceAvatarDescriptorSchema } from '../../avatar';
import { workspaceSlugSchema } from '../slug';

export const createWorkspaceSchema = z.object({
	name: nameSchema,
	slug: workspaceSlugSchema,
	avatar: workspaceAvatarDescriptorSchema.optional(),
});
