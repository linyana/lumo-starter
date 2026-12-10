import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { DbService } from '../../../common/db/db.service.js';
import { syncAuthorizationCatalog } from './index.js';

@Injectable()
export class CatalogSyncService implements OnApplicationBootstrap {
	private readonly logger = new Logger(CatalogSyncService.name);

	constructor(private readonly db: DbService) {}

	async onApplicationBootstrap(): Promise<void> {
		await syncAuthorizationCatalog({ client: this.db.client });
		this.logger.log('Permission catalog and system roles are in step with the code');
	}
}
