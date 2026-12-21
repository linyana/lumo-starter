import type { z } from 'zod';
import type { sessionStatusSchema, loginSessionSchema } from './index';

export type SessionStatus = z.infer<typeof sessionStatusSchema>;

export type LoginSession = z.infer<typeof loginSessionSchema>;
