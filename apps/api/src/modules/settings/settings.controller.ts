import { Controller, Get, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { updateUserSettingSchema, type UpdateUserSettingInput } from '@lumo/shared';
import { AuthenticatedOnly } from '../../common/decorators/authenticated-only.decorator.js';
import { CurrentPrincipal } from '../../common/decorators/current-principal.decorator.js';
import { ZodBody } from '../../common/pipes/zod-validation.pipe.js';
import { ApiZodBody } from '../../common/swagger/zod-openapi/index.js';
import type { AuthPrincipal } from '../../common/types/index.js';
import { SettingsService } from './settings.service.js';

@ApiTags('settings')
@Controller('settings')
export class SettingsController {
	constructor(private readonly settings: SettingsService) {}

	@AuthenticatedOnly()
	@Get('me')
	async mine(@CurrentPrincipal() principal: AuthPrincipal) {
		return { setting: await this.settings.mine(principal.id) };
	}

	@AuthenticatedOnly()
	@Patch('me')
	@ApiZodBody(updateUserSettingSchema)
	async updateMine(
		@CurrentPrincipal() principal: AuthPrincipal,
		@ZodBody(updateUserSettingSchema) input: UpdateUserSettingInput,
	) {
		return { setting: await this.settings.updateMine({ userId: principal.id, input }) };
	}
}
