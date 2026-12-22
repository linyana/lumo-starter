import { Controller, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
	createWorkspaceSchema,
	updateWorkspaceSchema,
	workspaceParamsSchema,
	type CreateWorkspaceInput,
	type UpdateWorkspaceInput,
	type WorkspaceParams,
} from '@lumo/shared';
import { AuthenticatedOnly } from '../../common/decorators/authenticated-only.decorator.js';
import { CurrentActor } from '../../common/decorators/current-user.decorator.js';
import { RequirePermissions } from '../../common/decorators/permissions.decorator.js';
import { ZodBody, ZodParams } from '../../common/pipes/zod-validation.pipe.js';
import { ApiZodBody } from '../../common/swagger/zod-openapi/index.js';
import type { AuthActor } from '../../common/types/index.js';
import { WorkspacesService } from './workspaces.service.js';

@ApiTags('workspaces')
@Controller('workspaces')
export class WorkspacesController {
	constructor(private readonly workspaces: WorkspacesService) {}

	@Post()
	@AuthenticatedOnly()
	@ApiZodBody(createWorkspaceSchema)
	async create(
		@CurrentActor() actor: AuthActor,
		@ZodBody(createWorkspaceSchema) input: CreateWorkspaceInput,
	) {
		return { workspace: await this.workspaces.create({ actor, input }) };
	}

	@Patch(':id')
	@RequirePermissions('workspace:update')
	@ApiZodBody(updateWorkspaceSchema)
	async update(
		@CurrentActor() actor: AuthActor,
		@ZodParams(workspaceParamsSchema) { id }: WorkspaceParams,
		@ZodBody(updateWorkspaceSchema) input: UpdateWorkspaceInput,
	) {
		return { workspace: await this.workspaces.update({ actor, id, input }) };
	}
}
