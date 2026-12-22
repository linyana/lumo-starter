import { z } from 'zod';
import { userAvatarDescriptorSchema } from '../../avatar';
import { roleRefSchema } from '../../../common/rbac/role';

export const memberSchema = z.object({
	id: z.string(),
	email: z.string(),
	username: z.string(),
	avatar: userAvatarDescriptorSchema,
	roles: z.array(roleRefSchema),
	createdAt: z.iso.datetime(),
	lastActiveAt: z.iso.datetime().nullable(),
});
