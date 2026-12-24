import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthenticatedRequest, AuthPrincipal } from '../types/index.js';

export const CurrentPrincipal = createParamDecorator(
	(_data: unknown, context: ExecutionContext): AuthPrincipal => {
		const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
		if (!request.principal) {
			throw new Error('CurrentPrincipal used on a route without JwtAuthGuard');
		}
		return request.principal;
	},
);
