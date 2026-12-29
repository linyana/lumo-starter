import { Controller, Get, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
	createProviderSchema,
	listProvidersQuerySchema,
	providerParamsSchema,
	providerProbeSchema,
	providerTestSchema,
	updateProviderSchema,
	type CreateProviderInput,
	type ListProvidersQuery,
	type ProviderParams,
	type ProviderProbeInput,
	type ProviderTestInput,
	type UpdateProviderInput,
} from '@lumo/shared';
import { ProviderService } from './provider.service.js';
import { RequirePermissions } from '../../common/decorators/permissions.decorator.js';
import { CurrentPrincipal } from '../../common/decorators/current-principal.decorator.js';
import { ZodBody, ZodParams, ZodQuery } from '../../common/pipes/zod-validation.pipe.js';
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
		return this.providerService.list({ principal, query });
	}

	@Post('verify')
	@RequirePermissions('provider:create')
	async verify(@ZodBody(providerProbeSchema) input: ProviderProbeInput) {
		return this.providerService.verify({ input });
	}

	@Post('models')
	@RequirePermissions('provider:create')
	async models(@ZodBody(providerProbeSchema) input: ProviderProbeInput) {
		return this.providerService.listModels({ input });
	}

	@Post('test')
	@RequirePermissions('provider:create')
	async test(@ZodBody(providerTestSchema) input: ProviderTestInput) {
		return this.providerService.testModels({ input });
	}

	@Post(':id/models')
	@RequirePermissions('provider:update')
	async modelsFor(
		@CurrentPrincipal() principal: AuthPrincipal,
		@ZodParams(providerParamsSchema) { id }: ProviderParams,
		@ZodBody(providerProbeSchema) input: ProviderProbeInput,
	) {
		return this.providerService.listModelsFor({ principal, id, input });
	}

	@Post(':id/test')
	@RequirePermissions('provider:update')
	async testFor(
		@CurrentPrincipal() principal: AuthPrincipal,
		@ZodParams(providerParamsSchema) { id }: ProviderParams,
		@ZodBody(providerTestSchema) input: ProviderTestInput,
	) {
		return this.providerService.testModelsFor({ principal, id, input });
	}

	@Patch(':id')
	@RequirePermissions('provider:update')
	async update(
		@CurrentPrincipal() principal: AuthPrincipal,
		@ZodParams(providerParamsSchema) { id }: ProviderParams,
		@ZodBody(updateProviderSchema) input: UpdateProviderInput,
	) {
		return { provider: await this.providerService.update({ principal, id, input }) };
	}
}
