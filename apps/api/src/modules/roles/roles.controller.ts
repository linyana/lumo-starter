import { Controller, Delete, Get, HttpCode, HttpStatus, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
	createRoleSchema,
	listRolesQuerySchema,
	roleParamsSchema,
	updateRoleSchema,
	type CreateRoleInput,
	type ListRolesQuery,
	type RoleParams,
	type UpdateRoleInput,
} from '@lumo/shared';
import { CurrentPrincipal } from '../../common/decorators/current-principal.decorator.js';
import { RequirePermissions } from '../../common/decorators/permissions.decorator.js';
import { SkipEnvelope } from '../../common/decorators/skip-envelope.decorator.js';
import { ZodBody, ZodParams, ZodQuery } from '../../common/pipes/zod-validation.pipe.js';
import { ApiZodBody } from '../../common/swagger/zod-openapi/index.js';
import type { AuthPrincipal } from '../../common/types/index.js';
import { RolesService } from './roles.service.js';

@ApiTags('roles')
@Controller('roles')
export class RolesController {
	constructor(private readonly roles: RolesService) {}

	@Get()
	@RequirePermissions('role:read')
	async list(
		@ZodQuery(listRolesQuerySchema) query: ListRolesQuery,
		@CurrentPrincipal() principal: AuthPrincipal,
	) {
		return this.roles.list({ query, workspaceId: principal.workspaceId });
	}

	@Get(':id')
	@RequirePermissions('role:read')
	async get(
		@CurrentPrincipal() principal: AuthPrincipal,
		@ZodParams(roleParamsSchema) { id }: RoleParams,
	) {
		return { role: await this.roles.findById({ workspaceId: principal.workspaceId, id }) };
	}

	@Post()
	@RequirePermissions('role:create')
	@ApiZodBody(createRoleSchema)
	async create(
		@CurrentPrincipal() principal: AuthPrincipal,
		@ZodBody(createRoleSchema) input: CreateRoleInput,
	) {
		return { role: await this.roles.create({ principal, input }) };
	}

	@Patch(':id')
	@RequirePermissions('role:update')
	@ApiZodBody(updateRoleSchema)
	async update(
		@CurrentPrincipal() principal: AuthPrincipal,
		@ZodParams(roleParamsSchema) { id }: RoleParams,
		@ZodBody(updateRoleSchema) input: UpdateRoleInput,
	) {
		return { role: await this.roles.update({ principal, id, input }) };
	}

	@Delete(':id')
	@RequirePermissions('role:delete')
	@HttpCode(HttpStatus.NO_CONTENT)
	@SkipEnvelope()
	async remove(
		@CurrentPrincipal() principal: AuthPrincipal,
		@ZodParams(roleParamsSchema) { id }: RoleParams,
	) {
		await this.roles.remove({ principal, id });
	}
}
