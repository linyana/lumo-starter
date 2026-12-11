import {
	type CallHandler,
	type ExecutionContext,
	Injectable,
	type NestInterceptor,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { delay, type Observable } from 'rxjs';
import { SKIP_DELAY } from '../decorators/skip-delay.decorator.js';
import { isProduction } from '../config/runtime/index.js';

@Injectable()
export class DelayInterceptor implements NestInterceptor {
	private readonly ms: number;

	constructor(
		config: ConfigService,
		private readonly reflector: Reflector,
	) {
		this.ms = isProduction() ? 0 : (config.get<number>('API_DELAY_MS') ?? 0);
	}

	intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
		const skip = this.reflector.getAllAndOverride<boolean>(SKIP_DELAY, [
			context.getHandler(),
			context.getClass(),
		]);

		// `delay(0)` is not free: rxjs schedules a timer, and a timer on this platform resolves in
		// milliseconds of wall clock. No delay means no scheduler at all.
		if (skip || this.ms === 0) return next.handle();

		return next.handle().pipe(delay(this.ms));
	}
}
