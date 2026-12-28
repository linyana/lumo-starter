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
} from '@lumo/shared';
import { sealSecret } from '../../common/crypto/index.js';
import { DbService } from '../../common/db/db.service.js';
import type { OrmSource } from '../../common/db/db.service.js';
import { AppException } from '../../common/errors/app.exception.js';
import { paginate } from '../../common/pagination/index.js';
import type { AuthPrincipal } from '../../common/types/index.js';
import { toWireProvider, type ProviderRow } from './mapper/index.js';
import { providerView, providersIn } from './view/index.js';

const hintOf = (apiKey: string): string =>
	apiKey.length <= 4 ? '••••' : `••••${apiKey.slice(-4)}`;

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

		return { ...page, items: page.items.map(toWireProvider) };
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

		return toWireProvider(row);
	}
}
