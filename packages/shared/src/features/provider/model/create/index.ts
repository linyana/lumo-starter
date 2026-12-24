import { z } from 'zod';
import { nameSchema } from '../../../../common/field';
import { MODEL_ID_MAX, MODEL_PRICE_MAX, MODEL_PRICE_SCALE } from '../../constants';

const PRICE_PATTERN = /^\d{1,6}(?:\.\d{1,6})?$/;

/** USD per 1M tokens, normalized to the decimal text the numeric(12, 6) column reads back. */
export const modelPriceSchema = z
	.union([
		z.number().finite().min(0).max(MODEL_PRICE_MAX),
		z.string().trim().regex(PRICE_PATTERN, {
			error: 'Price must be a non-negative number with at most 6 decimals',
		}),
	])
	.transform((value) => (typeof value === 'number' ? value.toFixed(MODEL_PRICE_SCALE) : value));

export const createProviderModelSchema = z.object({
	modelId: z
		.string({ error: 'Model id is required' })
		.trim()
		.min(1, { error: 'Model id is required' })
		.max(MODEL_ID_MAX, { error: `Model id must be at most ${MODEL_ID_MAX} characters` }),
	name: nameSchema.nullable().optional(),
	enabled: z.boolean().optional(),
	contextWindow: z.number().int().positive().nullable().optional(),
	maxOutput: z.number().int().positive().nullable().optional(),
	inputPricePerMTok: modelPriceSchema.nullable().optional(),
	outputPricePerMTok: modelPriceSchema.nullable().optional(),
	cacheReadPricePerMTok: modelPriceSchema.nullable().optional(),
	cacheWritePricePerMTok: modelPriceSchema.nullable().optional(),
});
