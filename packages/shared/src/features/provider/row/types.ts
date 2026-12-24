import type { z } from 'zod';
import type { providerProtocolSchema, providerSchema } from './index';

export type ProviderProtocol = z.infer<typeof providerProtocolSchema>;

export type Provider = z.infer<typeof providerSchema>;
