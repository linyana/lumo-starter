import { Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
	createProviderSchema,
	listProvidersQuerySchema,
	type CreateProviderInput,
	type ListProvidersQuery,
} from '@lumo/shared';
import { ProviderService } from './provider.service.js';
import { RequirePermissions } from '../../common/decorators/permissions.decorator.js';
import { CurrentActor } from '../../common/decorators/current-user.decorator.js';
import { ZodBody, ZodQuery } from '../../common/pipes/zod-validation.pipe.js';
import type { AuthActor } from '../../common/types/index.js';

@ApiTags('provider')
@Controller('provider')
export class ProviderController {
	constructor(private readonly providerService: ProviderService) {}

	@Post()
	@RequirePermissions('provider:create')
	async create(
		@CurrentActor() actor: AuthActor,
		@ZodBody(createProviderSchema) input: CreateProviderInput,
	) {
		return { provider: await this.providerService.create({ actor, input }) };
	}

	@Get()
	@RequirePermissions('provider:read')
	async list(
		@CurrentActor() actor: AuthActor,
		@ZodQuery(listProvidersQuerySchema) query: ListProvidersQuery,
	) {
		return this.providerService.list({ workspaceId: actor.workspaceId, query });
	}
}
