import type { z } from 'zod';
import type { providerKindSchema, providerPresetSchema } from '.';

export type ProviderKind = z.infer<typeof providerKindSchema>;

export type ProviderPreset = z.infer<typeof providerPresetSchema>;
