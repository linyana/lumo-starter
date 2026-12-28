import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
	PROVIDER_SLUG_MAX,
	providerSlugFrom,
	type CreateProviderInput,
	type FieldError,
	type ListProvidersQuery,
	type Paginated,
	type Provider as WireProvider,
	type ProviderModelsResult,
	type ProviderProbeInput,
	type ProviderTestInput,
	type ProviderTestResultsResult,
	type ProviderVerifyResult,
	type UpdateProviderInput,
} from '@lumo/shared';
import { sealSecret } from '../../common/crypto/index.js';
import { DbService } from '../../common/db/db.service.js';
import type { OrmSource } from '../../common/db/db.service.js';
import { AppException } from '../../common/errors/app.exception.js';
import { paginate } from '../../common/pagination/index.js';
import type { AuthPrincipal } from '../../common/types/index.js';
import { toWireProvider, type ProviderRow } from './mapper/index.js';
import { probeProvider, testProviderModels } from './probe/index.js';
import { providerView, providersIn } from './view/index.js';

const modelCountsOf = async ({
	client,
	providerIds,
}: {
	client: OrmSource;
	providerIds: readonly string[];
}): Promise<Map<string, number>> => {
	if (providerIds.length === 0) return new Map();

	const rows = await client.orm.public.Model.where((model) => model.providerId.in([...providerIds]))
		.select('providerId')
		.all();

	const counts = new Map<string, number>();
	for (const row of rows) {
		const id = String(row.providerId);
		counts.set(id, (counts.get(id) ?? 0) + 1);
	}

	return counts;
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

		const counts = await modelCountsOf({
			client: this.db,
			providerIds: page.items.map((row) => row.id),
		});

		return {
			...page,
			items: page.items.map((row) =>
				toWireProvider({ row, modelCount: counts.get(String(row.id)) ?? 0 }),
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
			});

			return providerView({ client: tx, workspaceId: principal.workspaceId })
				.whereUnique({ id: existing.id })
				.firstOrThrow();
		});

		const counts = await modelCountsOf({
			client: this.db,
			providerIds: [row.id],
		});
		return toWireProvider({ row, modelCount: counts.get(String(row.id)) ?? 0 });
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

		return toWireProvider({ row, modelCount: input.models?.length ?? 0 });
	}
}
