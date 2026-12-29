import { z } from 'zod';
import {
	providerModelCandidateSchema,
	providerModelSchema,
	providerProtocolSchema,
	type Provider as WireProvider,
	type ProviderModel as WireProviderModel,
} from '@lumo/shared';
import type { ResultType } from '@prisma/orm-postgres/components/runtime';
import type { Db } from '../../../common/db/db.service.js';
import type { Plain } from '../../../common/db/plain/index.js';

export const providerRow = (provider: Pick<Db['orm']['public']['Provider'], 'select'>) =>
	provider.select(
		'id',
		'vendor',
		'slug',
		'name',
		'baseUrl',
		'protocol',
		'apiKeyCiphertext',
		'apiKeyHint',
		'enabled',
		'catalog',
		'catalogSyncedAt',
		'createdAt',
	);

export type ProviderRow = Plain<ResultType<ReturnType<typeof providerRow>>>;

export const providerModelRow = (model: Pick<Db['orm']['public']['Model'], 'select'>) =>
	model.select(
		'id',
		'providerId',
		'modelId',
		'name',
		'enabled',
		'contextWindow',
		'maxOutput',
		'inputPricePerMTok',
		'outputPricePerMTok',
		'cacheReadPricePerMTok',
		'cacheWritePricePerMTok',
	);

export type ProviderModelRow = Plain<ResultType<ReturnType<typeof providerModelRow>>>;

const catalogOf = (value: unknown) => {
	const parsed = z.array(providerModelCandidateSchema).safeParse(value);
	return parsed.success ? parsed.data : [];
};

const priceOf = (value: unknown): string | null =>
	value === null || value === undefined ? null : String(value);

export const toWireProviderModel = (row: ProviderModelRow): WireProviderModel =>
	providerModelSchema.parse({
		id: String(row.id),
		modelId: row.modelId,
		name: row.name,
		enabled: row.enabled,
		contextWindow: row.contextWindow,
		maxOutput: row.maxOutput,
		inputPricePerMTok: priceOf(row.inputPricePerMTok),
		outputPricePerMTok: priceOf(row.outputPricePerMTok),
		cacheReadPricePerMTok: priceOf(row.cacheReadPricePerMTok),
		cacheWritePricePerMTok: priceOf(row.cacheWritePricePerMTok),
	});

export const toWireProvider = ({
	row,
	models,
}: {
	row: ProviderRow;
	models: readonly WireProviderModel[];
}): WireProvider => ({
	id: row.id,
	vendor: row.vendor,
	slug: row.slug,
	name: row.name,
	baseUrl: row.baseUrl,
	protocol: providerProtocolSchema.parse(row.protocol),
	apiKeyHint: row.apiKeyHint,
	enabled: row.enabled,
	catalog: catalogOf(row.catalog),
	models: [...models],
	modelCount: models.length,
	catalogSyncedAt: row.catalogSyncedAt === null ? null : row.catalogSyncedAt.toISOString(),
	createdAt: row.createdAt.toISOString(),
});
