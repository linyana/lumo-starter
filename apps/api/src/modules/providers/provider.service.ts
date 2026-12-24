import { Injectable } from '@nestjs/common';
import type { CreateProviderInput, ListProvidersQuery, Provider } from '@lumo/shared';
import { DbService } from '../../common/db/db.service.js';
import { AuthPrincipal } from '../../common/types/index.js';

@Injectable()
export class ProviderService {
	constructor(private readonly db: DbService) {}

	list({ workspaceId, query }: { workspaceId: string; query: ListProvidersQuery }) {
		void this.db;
		void workspaceId;
		return query;
	}

	async create({
		principal,
		input,
	}: {
		principal: AuthPrincipal;
		input: CreateProviderInput;
	}): Promise<Provider> {
		void principal;
		return {
			id: '',
			vendor: input.vendor ?? null,
			slug: input.slug ?? '',
			name: input.name,
			baseUrl: input.baseUrl ?? null,
			protocol: input.protocol ?? 'chat',
			apiKeyHint: null,
			enabled: input.enabled ?? true,
			catalogSyncedAt: null,
			createdAt: new Date().toISOString(),
		};
	}
}
