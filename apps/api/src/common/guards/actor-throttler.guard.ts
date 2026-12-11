import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { AuthenticatedRequest } from '../types/index.js';

/**
 * A limit belongs to a principal, not to an address: behind a load balancer every client can share
 * one address, and one client can hold many. It runs after `JwtAuthGuard`, so the key is the actor
 * the signature proved; a public route has none and falls back to the address.
 */
@Injectable()
export class ActorThrottlerGuard extends ThrottlerGuard {
	protected override async getTracker(request: Record<string, unknown>): Promise<string> {
		const actorId = (request as unknown as AuthenticatedRequest).actor?.id;
		return actorId ?? (await super.getTracker(request));
	}
}
