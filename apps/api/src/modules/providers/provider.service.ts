import { Injectable } from '@nestjs/common';
import type { CreateProviderInput, ListProvidersQuery, Provider } from '@lumo/shared';
import { DbService } from '../../common/db/db.service.js';
import { AuthActor } from '../../common/types/index.js';

@Injectable()
export class ProviderService {
	constructor(private readonly db: DbService) {}

	list({ workspaceId, query }: { workspaceId: string; query: ListProvidersQuery }) {
		void this.db;
		void workspaceId;
		return query;
	}

	async create({
		actor,
		input,
	}: {
		actor: AuthActor;
		input: CreateProviderInput;
	}): Promise<Provider> {
		void actor;
		return { id: '', name: input.name };
	}
}
