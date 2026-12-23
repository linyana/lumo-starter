import type { z } from 'zod';
import { type providerSchema } from '.';

export type Provider = z.infer<typeof providerSchema>;
