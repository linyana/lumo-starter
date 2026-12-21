import { z } from 'zod';
import { SESSION_STATUSES } from '../constants';

export const sessionStatusSchema = z.enum(SESSION_STATUSES);

export const loginSessionSchema = z.object({
	id: z.string(),
	userId: z.string(),
	username: z.string(),
	email: z.string(),
	loginAt: z.iso.datetime(),
	lastActiveAt: z.iso.datetime(),
	expiresAt: z.iso.datetime(),
	logoutAt: z.iso.datetime().nullable(),
	revokedAt: z.iso.datetime().nullable(),
	ipAddress: z.string().nullable(),
	userAgent: z.string().nullable(),
	status: sessionStatusSchema,
	current: z.boolean(),
});
