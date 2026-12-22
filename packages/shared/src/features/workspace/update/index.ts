import { z } from 'zod';
import { nameSchema } from '../../../common/field';
import { workspaceAvatarDescriptorSchema } from '../../avatar';

export const updateWorkspaceSchema = z.object({
	name: nameSchema.optional(),
	avatar: workspaceAvatarDescriptorSchema.optional(),
});

export type { UpdateWorkspaceInput } from './types';
