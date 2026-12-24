import {
	Controller,
	Cookies,
	Get,
	HttpCode,
	HttpStatus,
	Patch,
	Post,
	Req,
	Res,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
	loginSchema,
	patchProfileSchema,
	registerSchema,
	switchWorkspaceSchema,
	type AuthResult,
	type LoginInput,
	type PatchProfileInput,
	type RegisterInput,
	type SwitchWorkspaceInput,
} from '@lumo/shared';
import type { NodeRequest, NodeResponse } from '@nestjs/platform-node';
import { AuthenticatedOnly } from '../../common/decorators/authenticated-only.decorator.js';
import { CurrentPrincipal } from '../../common/decorators/current-principal.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { SkipEnvelope } from '../../common/decorators/skip-envelope.decorator.js';
import { AppException } from '../../common/errors/app.exception.js';
import { ZodBody } from '../../common/pipes/zod-validation.pipe.js';
import { ApiZodBody } from '../../common/swagger/zod-openapi/index.js';
import type { AuthPrincipal } from '../../common/types/index.js';
import { AuthService } from './auth.service.js';
import { clientOf } from './client/index.js';
import { REFRESH_COOKIE, clearRefreshCookie, setRefreshCookie } from './refresh-cookie/index.js';
import type { IssuedTokens } from './token.service.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
	constructor(private readonly auth: AuthService) {}

	@Public()
	@Post('register')
	@ApiZodBody(registerSchema)
	async register(
		@ZodBody(registerSchema) input: RegisterInput,
		@Req() request: NodeRequest,
		@Res({ passthrough: true }) res: NodeResponse,
	) {
		const result = await this.auth.register({ input, client: clientOf({ request }) });
		this.attachRefreshCookie({ res, tokens: result.tokens });
		return this.toWireResult(result);
	}

	@Public()
	@Post('login')
	@HttpCode(HttpStatus.OK)
	@ApiZodBody(loginSchema)
	async login(
		@ZodBody(loginSchema) input: LoginInput,
		@Req() request: NodeRequest,
		@Res({ passthrough: true }) res: NodeResponse,
	) {
		const result = await this.auth.login({ input, client: clientOf({ request }) });
		this.attachRefreshCookie({ res, tokens: result.tokens });
		return this.toWireResult(result);
	}

	@Public()
	@Post('refresh')
	@HttpCode(HttpStatus.OK)
	async refresh(
		@Cookies(REFRESH_COOKIE) raw: string | undefined,
		@Req() request: NodeRequest,
		@Res({ passthrough: true }) res: NodeResponse,
	) {
		if (!raw) throw new AppException('UNAUTHORIZED');

		const result = await this.auth.refresh({ rawToken: raw, client: clientOf({ request }) });
		this.attachRefreshCookie({ res, tokens: result.tokens });
		return this.toWireResult(result);
	}

	@AuthenticatedOnly()
	@Post('switch-workspace')
	@HttpCode(HttpStatus.OK)
	@ApiZodBody(switchWorkspaceSchema)
	async switchWorkspace(
		@CurrentPrincipal() principal: AuthPrincipal,
		@ZodBody(switchWorkspaceSchema) input: SwitchWorkspaceInput,
		@Req() request: NodeRequest,
		@Res({ passthrough: true }) res: NodeResponse,
	) {
		const result = await this.auth.switchWorkspace({
			userId: principal.id,
			workspaceId: input.workspaceId,
			client: clientOf({ request }),
		});
		this.attachRefreshCookie({ res, tokens: result.tokens });
		return this.toWireResult(result);
	}

	@Public()
	@Post('logout')
	@HttpCode(HttpStatus.NO_CONTENT)
	@SkipEnvelope()
	async logout(
		@Cookies(REFRESH_COOKIE) raw: string | undefined,
		@Res({ passthrough: true }) res: NodeResponse,
	): Promise<void> {
		if (raw) await this.auth.logout(raw);
		clearRefreshCookie(res);
	}

	@AuthenticatedOnly()
	@Get('me')
	async me(@CurrentPrincipal() principal: AuthPrincipal) {
		return this.auth.session({ userId: principal.id, workspaceId: principal.workspaceId });
	}

	@AuthenticatedOnly()
	@Patch('me')
	@ApiZodBody(patchProfileSchema)
	async updateMe(
		@CurrentPrincipal() principal: AuthPrincipal,
		@ZodBody(patchProfileSchema) input: PatchProfileInput,
	) {
		return {
			user: await this.auth.updateProfile({
				userId: principal.id,
				workspaceId: principal.workspaceId,
				input,
			}),
		};
	}

	private toWireResult({ accessToken, user, permissions, workspace, workspaces }: AuthResult) {
		return { accessToken, user, permissions, workspace, workspaces };
	}

	private attachRefreshCookie({ res, tokens }: { res: NodeResponse; tokens: IssuedTokens }): void {
		setRefreshCookie({ res, token: tokens.refreshToken, expiresAt: tokens.refreshExpiresAt });
	}
}
