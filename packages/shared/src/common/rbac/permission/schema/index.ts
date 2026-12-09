import { z } from 'zod';
import { PERMISSION_KEYS } from '../constants';

export const permissionSchema = z.enum(PERMISSION_KEYS);

export const permissionListSchema = z
	.array(permissionSchema)
	.min(1, { error: 'Pick at least one permission' });
