import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { listProvidersQuerySchema, type ListProvidersQuery } from '@lumo/shared';
import { ProviderService } from './provider.service.js';
import { RequirePermissions } from '../../common/decorators/permissions.decorator.js';
import { CurrentActor } from '../../common/decorators/current-user.decorator.js';
import { ZodQuery } from '../../common/pipes/zod-validation.pipe.js';
import type { AuthActor } from '../../common/types/index.js';

@ApiTags('provider')
@Controller('provider')
export class ProviderController {
	constructor(private readonly providerService: ProviderService) {}

	@Get()
	@RequirePermissions('provider:read')
	async list(
		@CurrentActor() actor: AuthActor,
		@ZodQuery(listProvidersQuerySchema) query: ListProvidersQuery,
	) {
		return this.providerService.list({ workspaceId: actor.workspaceId, query });
	}
}
