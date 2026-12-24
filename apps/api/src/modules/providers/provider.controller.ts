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
import { CurrentPrincipal } from '../../common/decorators/current-principal.decorator.js';
import { ZodBody, ZodQuery } from '../../common/pipes/zod-validation.pipe.js';
import type { AuthPrincipal } from '../../common/types/index.js';

@ApiTags('provider')
@Controller('provider')
export class ProviderController {
	constructor(private readonly providerService: ProviderService) {}

	@Post()
	@RequirePermissions('provider:create')
	async create(
		@CurrentPrincipal() principal: AuthPrincipal,
		@ZodBody(createProviderSchema) input: CreateProviderInput,
	) {
		return { provider: await this.providerService.create({ principal, input }) };
	}

	@Get()
	@RequirePermissions('provider:read')
	async list(
		@CurrentPrincipal() principal: AuthPrincipal,
		@ZodQuery(listProvidersQuerySchema) query: ListProvidersQuery,
	) {
		return this.providerService.list({ workspaceId: principal.workspaceId, query });
	}
}
