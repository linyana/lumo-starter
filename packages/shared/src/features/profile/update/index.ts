import { z } from 'zod';
import { emailSchema, usernameSchema } from '../../../common/field';
import { userAvatarDescriptorSchema } from '../../avatar';

export const updateProfileSchema = z.object({
	username: usernameSchema,
	email: emailSchema,
	avatar: userAvatarDescriptorSchema.optional(),
});

export const patchProfileSchema = updateProfileSchema.partial();
