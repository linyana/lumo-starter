import { Injectable, Logger } from '@nestjs/common';
import { PRESENCE_TOUCH_MS } from '../config/runtime/index.js';
import { DbService } from '../db/db.service.js';

/**
 * Throttled, fire-and-forget "this session is still here" stamp on `login_sessions.lastActiveAt`
 * and `users.lastActiveAt`. A page can fire a dozen API calls in a burst; writes collapse to at
 * most one per session per throttle window. A failed write forgets the stamp so the next request
 * retries instead of waiting a full window.
 */
@Injectable()
export class PresenceService {
	private readonly logger = new Logger(PresenceService.name);
	private readonly touchedAt = new Map<string, number>();

	constructor(private readonly db: DbService) {}

	touch({ sessionId, userId }: { sessionId: string; userId: string }): void {
		const now = Date.now();
		const previous = this.touchedAt.get(sessionId);
		if (previous !== undefined && now - previous < PRESENCE_TOUCH_MS) return;

		this.touchedAt.set(sessionId, now);
		const at = new Date(now);
		this.stamp({ sessionId, userId, at }).catch((error: unknown) => {
			this.touchedAt.delete(sessionId);
			this.logger.warn(
				`Could not stamp activity for session ${sessionId}: ${error instanceof Error ? error.message : String(error)}`,
			);
		});
	}

	private async stamp({
		sessionId,
		userId,
		at,
	}: {
		sessionId: string;
		userId: string;
		at: Date;
	}): Promise<void> {
		await Promise.all([
			this.db.orm.public.LoginSession.whereUnique({ id: sessionId }).update({ lastActiveAt: at }),
			this.db.orm.public.User.whereUnique({ id: userId }).update({ lastActiveAt: at }),
		]);
	}
}
