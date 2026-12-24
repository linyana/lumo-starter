import { Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
	listSessionsQuerySchema,
	sessionParamsSchema,
	type ListSessionsQuery,
	type SessionParams,
} from '@lumo/shared';
import { CurrentPrincipal } from '../../common/decorators/current-principal.decorator.js';
import { RequirePermissions } from '../../common/decorators/permissions.decorator.js';
import { ZodParams, ZodQuery } from '../../common/pipes/zod-validation.pipe.js';
import type { AuthPrincipal } from '../../common/types/index.js';
import { SessionsService } from './sessions.service.js';

@ApiTags('sessions')
@Controller('sessions')
export class SessionsController {
	constructor(private readonly sessions: SessionsService) {}

	@Get()
	@RequirePermissions('session:read')
	async list(
		@CurrentPrincipal() principal: AuthPrincipal,
		@ZodQuery(listSessionsQuerySchema) query: ListSessionsQuery,
	) {
		return this.sessions.list({ principal, query });
	}

	@Post(':id/revoke')
	@RequirePermissions('session:revoke')
	@HttpCode(HttpStatus.NO_CONTENT)
	async revoke(
		@ZodParams(sessionParamsSchema) { id }: SessionParams,
		@CurrentPrincipal() principal: AuthPrincipal,
	): Promise<void> {
		await this.sessions.revoke({ principal, id });
	}
}
