import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
	PROVIDER_SLUG_MAX,
	providerSlugFrom,
	type CreateProviderInput,
	type CreateProviderModelInput,
	type FieldError,
	type ListProvidersQuery,
	type Paginated,
	type Provider as WireProvider,
	type ProviderModel as WireProviderModel,
	type ProviderModelsResult,
	type ProviderProbeInput,
	type ProviderTestInput,
	type ProviderTestResultsResult,
	type ProviderVerifyResult,
	type UpdateProviderInput,
} from '@lumo/shared';
import { openSecret, sealSecret } from '../../common/crypto/index.js';
import { DbService } from '../../common/db/db.service.js';
import type { OrmSource, Tx } from '../../common/db/db.service.js';
import { AppException } from '../../common/errors/app.exception.js';
import { paginate } from '../../common/pagination/index.js';
import type { AuthPrincipal } from '../../common/types/index.js';
import {
	providerModelRow,
	toWireProvider,
	toWireProviderModel,
	type ProviderRow,
} from './mapper/index.js';
import { probeProvider, testProviderModels } from './probe/index.js';
import { providerView, providersIn } from './view/index.js';

const modelsOf = async ({
	client,
	providerIds,
}: {
	client: OrmSource;
	providerIds: readonly string[];
}): Promise<Map<string, WireProviderModel[]>> => {
	if (providerIds.length === 0) return new Map();

	const rows = await providerModelRow(
		client.orm.public.Model.where((model) => model.providerId.in([...providerIds])),
	)
		.orderBy((model) => model.modelId.asc())
		.all();

	const models = new Map<string, WireProviderModel[]>();
	for (const row of rows) {
		const id = String(row.providerId);
		const list = models.get(id) ?? [];
		list.push(toWireProviderModel(row));
		models.set(id, list);
	}

	return models;
};

const syncModels = async ({
	tx,
	providerId,
	models,
}: {
	tx: Tx;
	providerId: string;
	models: readonly CreateProviderModelInput[];
}): Promise<void> => {
	const existing = await tx.orm.public.Model.where({ providerId }).select('id', 'modelId').all();
	const wanted = new Set(models.map((model) => model.modelId));
	const kept = new Map<string, string>();

	for (const row of existing) {
		if (wanted.has(row.modelId)) {
			kept.set(row.modelId, row.id);
			continue;
		}
		await tx.orm.public.Model.whereUnique({ id: row.id }).delete();
	}

	for (const model of models) {
		const id = kept.get(model.modelId);
		if (id === undefined) continue;

		const patch = {
			...(model.name === undefined ? {} : { name: model.name }),
			...(model.enabled === undefined ? {} : { enabled: model.enabled }),
			...(model.contextWindow === undefined ? {} : { contextWindow: model.contextWindow }),
			...(model.maxOutput === undefined ? {} : { maxOutput: model.maxOutput }),
			...(model.inputPricePerMTok === undefined
				? {}
				: { inputPricePerMTok: model.inputPricePerMTok }),
			...(model.outputPricePerMTok === undefined
				? {}
				: { outputPricePerMTok: model.outputPricePerMTok }),
			...(model.cacheReadPricePerMTok === undefined
				? {}
				: { cacheReadPricePerMTok: model.cacheReadPricePerMTok }),
			...(model.cacheWritePricePerMTok === undefined
				? {}
				: { cacheWritePricePerMTok: model.cacheWritePricePerMTok }),
		};
		if (Object.keys(patch).length === 0) continue;

		await tx.orm.public.Model.whereUnique({ id }).update(patch);
	}

	const additions = models.filter((model) => !kept.has(model.modelId));
	if (additions.length === 0) return;

	await tx.orm.public.Model.createAndCount(
		additions.map((model) => ({
			providerId,
			modelId: model.modelId,
			name: model.name ?? null,
			enabled: model.enabled ?? true,
			contextWindow: model.contextWindow ?? null,
			maxOutput: model.maxOutput ?? null,
			inputPricePerMTok: model.inputPricePerMTok ?? null,
			outputPricePerMTok: model.outputPricePerMTok ?? null,
			cacheReadPricePerMTok: model.cacheReadPricePerMTok ?? null,
			cacheWritePricePerMTok: model.cacheWritePricePerMTok ?? null,
		})),
	);
};

const hintOf = (apiKey: string): string =>
	apiKey.length <= 8 ? '•'.repeat(apiKey.length) : `${apiKey.slice(0, 4)}…${apiKey.slice(-4)}`;

const freeSlugOf = ({ base, taken }: { base: string; taken: ReadonlySet<string> }): string => {
	for (let suffix = 1; suffix < 100; suffix += 1) {
		const tail = suffix === 1 ? '' : `-${suffix}`;
		const candidate =
			suffix === 1
				? base
				: `${base.slice(0, PROVIDER_SLUG_MAX - tail.length).replace(/-+$/, '')}${tail}`;
		if (!taken.has(candidate)) return candidate;
	}

	throw new AppException({
		code: 'CONFLICT',
		message: 'This workspace has too many providers with that slug',
	});
};

const assertProviderFieldsFree = async ({
	client,
	workspaceId,
	explicitSlug,
	baseSlug,
	name,
}: {
	client: OrmSource;
	workspaceId: string;
	explicitSlug?: string;
	baseSlug: string;
	name: string;
}): Promise<string> => {
	const taken = await client.orm.public.Provider.where({ workspaceId })
		.select('slug', 'name')
		.all();
	const takenSlugs = new Set<string>(taken.map((row) => String(row.slug)));
	const slug = explicitSlug ?? freeSlugOf({ base: baseSlug, taken: takenSlugs });
	const details: FieldError[] = [];

	if (explicitSlug !== undefined && takenSlugs.has(explicitSlug))
		details.push({ path: 'slug', message: 'That provider slug is taken' });
	if (taken.some((row) => row.name === name))
		details.push({ path: 'name', message: 'That provider name is taken' });

	if (details.length === 0) return slug;

	throw new AppException({
		code: 'CONFLICT',
		message: details[0]?.message ?? 'That provider already exists',
		details,
	});
};

@Injectable()
export class ProviderService {
	constructor(
		private readonly db: DbService,
		private readonly config: ConfigService,
	) {}

	async list({
		principal,
		query,
	}: {
		principal: AuthPrincipal;
		query: ListProvidersQuery;
	}): Promise<Paginated<WireProvider>> {
		const search = query.search;
		const vendor = query.vendor;
		const protocol = query.protocol;
		const sortBy = query.sort ?? 'createdAt';
		const orderBy = query.order ?? 'desc';

		const filters = {
			workspaceId: principal.workspaceId,
			search,
			vendor,
			protocol,
		};

		const page = await paginate<ProviderRow>({
			db: this.db,
			query,
			find: ({ client, window }) =>
				providersIn({ client, ...filters })
					.orderBy((provider) => {
						const column = { name: provider.name, createdAt: provider.createdAt }[sortBy];
						return column[orderBy]();
					})
					.limit(window.limit)
					.offset(window.offset)
					.all(),
			count: ({ client }) =>
				providersIn({ client, ...filters })
					.aggregate((aggregate) => ({ total: aggregate.count() }))
					.then(({ total }) => total),
		});

		const models = await modelsOf({
			client: this.db,
			providerIds: page.items.map((row) => row.id),
		});

		return {
			...page,
			items: page.items.map((row) =>
				toWireProvider({ row, models: models.get(String(row.id)) ?? [] }),
			),
		};
	}

	async verify({ input }: { input: ProviderProbeInput }): Promise<ProviderVerifyResult> {
		const models = await probeProvider(input);
		return { ok: true, modelCount: models.length };
	}

	async listModels({ input }: { input: ProviderProbeInput }): Promise<ProviderModelsResult> {
		return { models: await probeProvider(input) };
	}

	async testModels({ input }: { input: ProviderTestInput }): Promise<ProviderTestResultsResult> {
		return { results: await testProviderModels(input) };
	}

	async probeInputFor({
		principal,
		id,
		input,
	}: {
		principal: AuthPrincipal;
		id: string;
		input: ProviderProbeInput;
	}): Promise<ProviderProbeInput> {
		const existing = await providerView({ client: this.db, workspaceId: principal.workspaceId })
			.where((provider) => provider.id.eq(id))
			.first();

		if (!existing) throw new AppException('NOT_FOUND');

		const typed = input.apiKey?.trim();
		if (typed !== undefined && typed !== '') return { ...input, apiKey: typed };
		if (existing.apiKeyCiphertext === null) return input;

		const secret = this.config.getOrThrow<string>('PROVIDER_KEY_SECRET');
		const stored = openSecret({ sealed: existing.apiKeyCiphertext, secret });
		return stored === null ? input : { ...input, apiKey: stored };
	}

	async listModelsFor({
		principal,
		id,
		input,
	}: {
		principal: AuthPrincipal;
		id: string;
		input: ProviderProbeInput;
	}): Promise<ProviderModelsResult> {
		const probe = await this.probeInputFor({ principal, id, input });
		return { models: await probeProvider(probe) };
	}

	async testModelsFor({
		principal,
		id,
		input,
	}: {
		principal: AuthPrincipal;
		id: string;
		input: ProviderTestInput;
	}): Promise<ProviderTestResultsResult> {
		const probe = await this.probeInputFor({ principal, id, input });
		return { results: await testProviderModels({ ...probe, models: input.models }) };
	}

	async update({
		principal,
		id,
		input,
	}: {
		principal: AuthPrincipal;
		id: string;
		input: UpdateProviderInput;
	}): Promise<WireProvider> {
		const existing = await providerView({ client: this.db, workspaceId: principal.workspaceId })
			.where((provider) => provider.id.eq(id))
			.first();

		if (!existing) throw new AppException('NOT_FOUND');

		if (input.name !== undefined && input.name !== existing.name) {
			const taken = await this.db.orm.public.Provider.where({ workspaceId: principal.workspaceId })
				.select('name')
				.all();
			if (taken.some((row) => row.name === input.name)) {
				const details: FieldError[] = [{ path: 'name', message: 'That provider name is taken' }];
				throw new AppException({
					code: 'CONFLICT',
					message: details[0]?.message ?? 'That provider already exists',
					details,
				});
			}
		}

		const secret = this.config.getOrThrow<string>('PROVIDER_KEY_SECRET');
		const apiKey = input.apiKey;

		const row = await this.db.transaction(async (tx) => {
			await tx.orm.public.Provider.whereUnique({ id: existing.id }).update({
				...(input.name === undefined ? {} : { name: input.name }),
				...(input.vendor === undefined ? {} : { vendor: input.vendor }),
				...(input.baseUrl === undefined ? {} : { baseUrl: input.baseUrl }),
				...(input.protocol === undefined ? {} : { protocol: input.protocol }),
				...(apiKey === undefined
					? {}
					: {
							apiKeyCiphertext: apiKey === null ? null : sealSecret({ plaintext: apiKey, secret }),
							apiKeyHint: apiKey === null ? null : hintOf(apiKey),
						}),
				...(input.enabled === undefined ? {} : { enabled: input.enabled }),
				...(input.catalog === undefined
					? {}
					: { catalog: input.catalog, catalogSyncedAt: new Date() }),
			});

			if (input.models !== undefined) {
				await syncModels({ tx, providerId: existing.id, models: input.models });
			}

			return providerView({ client: tx, workspaceId: principal.workspaceId })
				.whereUnique({ id: existing.id })
				.firstOrThrow();
		});

		const models = await modelsOf({
			client: this.db,
			providerIds: [row.id],
		});
		return toWireProvider({ row, models: models.get(String(row.id)) ?? [] });
	}

	async create({
		principal,
		input,
	}: {
		principal: AuthPrincipal;
		input: CreateProviderInput;
	}): Promise<WireProvider> {
		const baseSlug = providerSlugFrom({
			name: input.name,
			vendor: input.vendor ?? null,
		});
		const secret = this.config.getOrThrow<string>('PROVIDER_KEY_SECRET');
		const apiKey = input.apiKey;

		const row = await this.db.transaction(async (tx) => {
			const slug = await assertProviderFieldsFree({
				client: tx,
				workspaceId: principal.workspaceId,
				explicitSlug: input.slug,
				baseSlug,
				name: input.name,
			});

			const created = await tx.orm.public.Provider.create({
				workspaceId: principal.workspaceId,
				slug,
				name: input.name,
				vendor: input.vendor ?? null,
				baseUrl: input.baseUrl ?? null,
				protocol: input.protocol ?? 'chat',
				apiKeyCiphertext: apiKey === undefined ? null : sealSecret({ plaintext: apiKey, secret }),
				apiKeyHint: apiKey === undefined ? null : hintOf(apiKey),
				enabled: input.enabled ?? true,
				catalog: input.catalog ?? [],
				catalogSyncedAt: input.catalog === undefined ? null : new Date(),
			});

			const models = input.models ?? [];
			if (models.length > 0) {
				await tx.orm.public.Model.createAndCount(
					models.map((model) => ({
						providerId: created.id,
						modelId: model.modelId,
						name: model.name ?? null,
						enabled: model.enabled ?? true,
						contextWindow: model.contextWindow ?? null,
						maxOutput: model.maxOutput ?? null,
						inputPricePerMTok: model.inputPricePerMTok ?? null,
						outputPricePerMTok: model.outputPricePerMTok ?? null,
						cacheReadPricePerMTok: model.cacheReadPricePerMTok ?? null,
						cacheWritePricePerMTok: model.cacheWritePricePerMTok ?? null,
					})),
				);
			}

			return providerView({ client: tx, workspaceId: principal.workspaceId })
				.whereUnique({ id: created.id })
				.firstOrThrow();
		});

		const models = await modelsOf({
			client: this.db,
			providerIds: [row.id],
		});
		return toWireProvider({ row, models: models.get(String(row.id)) ?? [] });
	}
}
