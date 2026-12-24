import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { AuthenticatedRequest } from '../types/index.js';

/**
 * A limit belongs to a principal, not to an address: behind a load balancer every client can share
 * one address, and one client can hold many. It runs after `JwtAuthGuard`, so the key is the principal
 * the signature proved; a public route has none and falls back to the address.
 */
@Injectable()
export class PrincipalThrottlerGuard extends ThrottlerGuard {
	protected override async getTracker(request: Record<string, unknown>): Promise<string> {
		const principalId = (request as unknown as AuthenticatedRequest).principal?.id;
		return principalId ?? (await super.getTracker(request));
	}
}
