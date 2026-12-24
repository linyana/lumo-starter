import {
	Controller,
	Delete,
	Get,
	Header,
	HttpCode,
	HttpStatus,
	Patch,
	Post,
	StreamableFile,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Readable } from 'node:stream';
import {
	batchDeleteMembersSchema,
	createMemberSchema,
	listMembersQuerySchema,
	memberParamsSchema,
	updateMemberSchema,
	type BatchDeleteMembersInput,
	type CreateMemberInput,
	type ListMembersQuery,
	type MemberParams,
	type UpdateMemberInput,
} from '@lumo/shared';
import { CurrentPrincipal } from '../../common/decorators/current-principal.decorator.js';
import { RequirePermissions } from '../../common/decorators/permissions.decorator.js';
import { SkipEnvelope } from '../../common/decorators/skip-envelope.decorator.js';
import { ZodBody, ZodParams, ZodQuery } from '../../common/pipes/zod-validation.pipe.js';
import { ApiZodBody } from '../../common/swagger/zod-openapi/index.js';
import type { AuthPrincipal } from '../../common/types/index.js';
import { MembersService } from './members.service.js';

@ApiTags('members')
@Controller('members')
export class MembersController {
	constructor(private readonly members: MembersService) {}

	@Get()
	@RequirePermissions('member:read')
	async list(
		@ZodQuery(listMembersQuerySchema) query: ListMembersQuery,
		@CurrentPrincipal() principal: AuthPrincipal,
	) {
		return this.members.list({ query, workspaceId: principal.workspaceId });
	}

	@Get('assignable-roles')
	@RequirePermissions('member:read')
	async assignableRoles(@CurrentPrincipal() principal: AuthPrincipal) {
		return { roles: await this.members.assignableRoles({ principal }) };
	}

	@Get('export')
	@RequirePermissions('member:export')
	@SkipEnvelope()
	@Header('content-type', 'text/csv; charset=utf-8')
	@Header('content-disposition', 'attachment; filename="members.csv"')
	async exportCsv(
		@ZodQuery(listMembersQuerySchema) query: ListMembersQuery,
		@CurrentPrincipal() principal: AuthPrincipal,
	) {
		return new StreamableFile(
			Readable.from(this.members.exportCsv({ query, workspaceId: principal.workspaceId })),
		);
	}

	@Get(':id')
	@RequirePermissions('member:read')
	async get(
		@ZodParams(memberParamsSchema) { id }: MemberParams,
		@CurrentPrincipal() principal: AuthPrincipal,
	) {
		return { member: await this.members.getById({ id, workspaceId: principal.workspaceId }) };
	}

	@Post()
	@RequirePermissions('member:create')
	@ApiZodBody(createMemberSchema)
	async create(
		@ZodBody(createMemberSchema) input: CreateMemberInput,
		@CurrentPrincipal() principal: AuthPrincipal,
	) {
		return { member: await this.members.create({ principal, input }) };
	}

	@Patch(':id')
	@RequirePermissions('member:update')
	@ApiZodBody(updateMemberSchema)
	async update(
		@ZodParams(memberParamsSchema) { id }: MemberParams,
		@ZodBody(updateMemberSchema) input: UpdateMemberInput,
		@CurrentPrincipal() principal: AuthPrincipal,
	) {
		return { member: await this.members.update({ principal, id, input }) };
	}

	@Delete(':id')
	@RequirePermissions('member:delete')
	@HttpCode(HttpStatus.NO_CONTENT)
	@SkipEnvelope()
	async remove(
		@ZodParams(memberParamsSchema) { id }: MemberParams,
		@CurrentPrincipal() principal: AuthPrincipal,
	) {
		await this.members.remove({ principal, id });
	}

	@Post('batch-delete')
	@RequirePermissions('member:delete')
	@HttpCode(HttpStatus.NO_CONTENT)
	@SkipEnvelope()
	@ApiZodBody(batchDeleteMembersSchema)
	async removeMany(
		@ZodBody(batchDeleteMembersSchema) { ids }: BatchDeleteMembersInput,
		@CurrentPrincipal() principal: AuthPrincipal,
	): Promise<void> {
		await this.members.removeMany({ principal, ids });
	}
}
