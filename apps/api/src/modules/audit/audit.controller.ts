import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { listAuditQuerySchema, type ListAuditQuery } from '@lumo/shared';
import { CurrentPrincipal } from '../../common/decorators/current-principal.decorator.js';
import { RequirePermissions } from '../../common/decorators/permissions.decorator.js';
import { ZodQuery } from '../../common/pipes/zod-validation.pipe.js';
import type { AuthPrincipal } from '../../common/types/index.js';
import { AuditService } from './audit.service.js';

@ApiTags('audit')
@Controller('audit')
export class AuditController {
	constructor(private readonly audit: AuditService) {}

	@Get()
	@RequirePermissions('audit:read')
	async list(
		@CurrentPrincipal() principal: AuthPrincipal,
		@ZodQuery(listAuditQuerySchema) query: ListAuditQuery,
	) {
		return this.audit.list({ workspaceId: principal.workspaceId, query });
	}
}
