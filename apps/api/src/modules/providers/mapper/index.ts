import { providerProtocolSchema, type Provider as WireProvider } from '@lumo/shared';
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
		'apiKeyHint',
		'enabled',
		'catalogSyncedAt',
		'createdAt',
	);

export type ProviderRow = Plain<ResultType<ReturnType<typeof providerRow>>>;

export const toWireProvider = ({
	row,
	modelCount,
}: {
	row: ProviderRow;
	modelCount: number;
}): WireProvider => ({
	id: row.id,
	vendor: row.vendor,
	slug: row.slug,
	name: row.name,
	baseUrl: row.baseUrl,
	protocol: providerProtocolSchema.parse(row.protocol),
	apiKeyHint: row.apiKeyHint,
	enabled: row.enabled,
	modelCount,
	catalogSyncedAt: row.catalogSyncedAt === null ? null : row.catalogSyncedAt.toISOString(),
	createdAt: row.createdAt.toISOString(),
});
