import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { NodeRequest } from '@nestjs/platform-node';
import { accessClaimsSchema, principalOf } from '../auth/claims/index.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { AppException } from '../errors/app.exception.js';
import { PresenceService } from '../presence/index.js';
import type { AuthenticatedRequest } from '../types/index.js';

const bearerToken = (request: NodeRequest): string | undefined => {
	const header = request.headers.authorization;
	if (!header) return undefined;
	const [scheme, token] = header.split(' ');
	return scheme?.toLowerCase() === 'bearer' ? token : undefined;
};

/**
 * The token is the authority here: its signature proves it was minted by this API, and the grant it
 * carries is what the guards read. No query runs, so this is the same work at ten requests a second
 * as at ten thousand.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
	constructor(
		private readonly reflector: Reflector,
		private readonly jwt: JwtService,
		private readonly config: ConfigService,
		private readonly presence: PresenceService,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
			context.getHandler(),
			context.getClass(),
		]);
		if (isPublic) return true;

		const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
		const token = bearerToken(request);
		if (!token) throw new AppException('UNAUTHORIZED');

		try {
			const payload = await this.jwt.verifyAsync<Record<string, unknown>>(token, {
				secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
			});

			const principal = principalOf({ claims: accessClaimsSchema.parse(payload) });
			request.principal = principal;
			this.presence.touch({ sessionId: principal.sessionId, userId: principal.id });
			return true;
		} catch (error) {
			const expired = error instanceof Error && error.name === 'TokenExpiredError';
			throw new AppException({
				code: 'UNAUTHORIZED',
				message: expired
					? 'Your session expired, please sign in again'
					: 'Invalid token, please sign in again',
			});
		}
	}
}
