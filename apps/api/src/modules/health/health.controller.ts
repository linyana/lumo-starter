import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
	HealthCheck,
	HealthCheckService,
	HealthIndicatorService,
	type HealthIndicatorResult,
} from '@nestjs/terminus';
import { DbService } from '../../common/db/db.service.js';
import { querySnapshot } from '../../common/db/metrics/index.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { SkipDelay } from '../../common/decorators/skip-delay.decorator.js';
import { SkipEnvelope } from '../../common/decorators/skip-envelope.decorator.js';

@ApiTags('health')
@Controller('health')
export class HealthController {
	constructor(
		private readonly health: HealthCheckService,
		private readonly indicator: HealthIndicatorService,
		private readonly db: DbService,
	) {}

	@Public()
	@SkipEnvelope()
	@SkipDelay()
	@Get()
	@HealthCheck()
	check() {
		return this.health.check([
			() => this.checkDatabase(),
			() => this.checkPool(),
			() => this.checkQueries(),
		]);
	}

	/** Process liveness only: an orchestrator must not restart the API while the database is away. */
	@Public()
	@SkipEnvelope()
	@SkipDelay()
	@Get('live')
	live() {
		return { status: 'ok' };
	}

	private async checkDatabase(): Promise<HealthIndicatorResult> {
		const indicator = this.indicator.check('database');
		try {
			await this.db.ping();
			return indicator.up();
		} catch (error) {
			return indicator.down({
				message: error instanceof Error ? error.message : 'database unreachable',
			});
		}
	}

	/** `checkedOut` pins the pool size against demand; `waiting` above zero is the early warning
	 * that the next requests are about to time out acquiring a connection. */
	private checkPool(): HealthIndicatorResult {
		return this.indicator.check('pool').up(this.db.poolSnapshot());
	}

	/** The percentiles a capacity decision needs: when `p99` climbs while `failed` is flat, the next
	 * instance buys more than the next migration does. */
	private checkQueries(): HealthIndicatorResult {
		return this.indicator.check('queries').up(querySnapshot());
	}
}
