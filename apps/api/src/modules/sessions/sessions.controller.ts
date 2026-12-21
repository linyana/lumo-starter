import { Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
	listSessionsQuerySchema,
	sessionParamsSchema,
	type ListSessionsQuery,
	type SessionParams,
} from '@lumo/shared';
import { CurrentActor } from '../../common/decorators/current-user.decorator.js';
import { RequirePermissions } from '../../common/decorators/permissions.decorator.js';
import { ZodParams, ZodQuery } from '../../common/pipes/zod-validation.pipe.js';
import type { AuthActor } from '../../common/types/index.js';
import { SessionsService } from './sessions.service.js';

@ApiTags('sessions')
@Controller('sessions')
export class SessionsController {
	constructor(private readonly sessions: SessionsService) {}

	@Get()
	@RequirePermissions('session:read')
	async list(
		@CurrentActor() actor: AuthActor,
		@ZodQuery(listSessionsQuerySchema) query: ListSessionsQuery,
	) {
		return this.sessions.list({ actor, query });
	}

	@Post(':id/revoke')
	@RequirePermissions('session:revoke')
	@HttpCode(HttpStatus.NO_CONTENT)
	async revoke(
		@ZodParams(sessionParamsSchema) { id }: SessionParams,
		@CurrentActor() actor: AuthActor,
	): Promise<void> {
		await this.sessions.revoke({ actor, id });
	}
}
