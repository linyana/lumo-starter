import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
	providerSlugFrom,
	type CreateProviderInput,
	type FieldError,
	type ListProvidersQuery,
	type Paginated,
	type Provider as WireProvider,
} from '@lumo/shared';
import { or } from '@prisma/orm-postgres/orm-client';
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

const assertProviderFieldsFree = async ({
	client,
	workspaceId,
	slug,
	name,
}: {
	client: OrmSource;
	workspaceId: string;
	slug: string;
	name: string;
}): Promise<void> => {
	const taken = await client.orm.public.Provider.where({ workspaceId })
		.where((provider) => or(provider.slug.eq(slug), provider.name.eq(name)))
		.select('slug', 'name')
		.all();

	const details: FieldError[] = [];

	if (taken.some((row) => row.slug === slug))
		details.push({ path: 'slug', message: 'That provider slug is taken' });
	if (taken.some((row) => row.name === name))
		details.push({ path: 'name', message: 'That provider name is taken' });

	if (details.length === 0) return;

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
		const slug = input.slug ?? providerSlugFrom({ name: input.name, vendor: input.vendor ?? null });
		const secret = this.config.getOrThrow<string>('PROVIDER_KEY_SECRET');
		const apiKey = input.apiKey;

		const row = await this.db.transaction(async (tx) => {
			await assertProviderFieldsFree({
				client: tx,
				workspaceId: principal.workspaceId,
				slug,
				name: input.name,
			});

			const created = await tx.orm.public.Provider.create({
				workspaceId: principal.workspaceId,
				slug,
				name: input.name,
				vendor: input.vendor ?? null,
				baseUrl: input.baseUrl ?? null,
				protocol: input.protocol ?? 'chat',
				apiKeyCiphertext:
					apiKey === undefined ? null : sealSecret({ plaintext: apiKey, secret }),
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
