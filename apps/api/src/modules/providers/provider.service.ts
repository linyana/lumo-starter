import { Injectable } from '@nestjs/common';
import type { ListProvidersQuery } from '@lumo/shared';
import { DbService } from '../../common/db/db.service.js';

@Injectable()
export class ProviderService {
	constructor(private readonly db: DbService) {}

	list({ workspaceId, query }: { workspaceId: string; query: ListProvidersQuery }) {
		void this.db;
		void workspaceId;
		return query;
	}
}
