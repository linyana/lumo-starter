import {
	type ArgumentsHost,
	Catch,
	type ExceptionFilter,
	HttpException,
	HttpStatus,
	Logger,
} from '@nestjs/common';
import { SqlConnectionError } from '@prisma/orm-family-sql/errors';
import type { ApiFailure, ErrorCode, FieldError } from '@lumo/shared';
import type { NodeRequest, NodeResponse } from '@nestjs/platform-node';
import { reasonOf } from '../errors/reason/index.js';
import { ERRORS } from '../errors/table/index.js';

const STATUS_TO_CODE: Record<number, ErrorCode> = {
	400: 'BAD_REQUEST',
	401: 'UNAUTHORIZED',
	403: 'FORBIDDEN',
	404: 'NOT_FOUND',
	409: 'CONFLICT',
	429: 'RATE_LIMITED',
	503: 'SERVICE_UNAVAILABLE',
};

const defaultBody = ({ code, details }: { code: ErrorCode; details?: unknown }): ApiFailure => ({
	error: { code, message: ERRORS[code].message, details },
});

const SQL_STATE_TO_CODE: Record<string, ErrorCode> = {
	'23505': 'CONFLICT',
	'23503': 'CONFLICT',
	'53300': 'SERVICE_UNAVAILABLE',
};

const RUNTIME_TO_CODE: Record<string, ErrorCode> = {
	'RUNTIME.NO_ROWS': 'NOT_FOUND',
};

const isUnreachable = (sqlState: string): boolean =>
	sqlState.startsWith('08') || sqlState.startsWith('57P');

type DatabaseError = { code?: string; sqlState?: string; details?: unknown };

/** A constraint the database rejected carries `sqlState`; an ORM failure carries a dotted `code`. */
const asDatabaseError = (error: unknown): DatabaseError | undefined => {
	if (typeof error !== 'object' || error === null) return undefined;

	const candidate = error as { code?: unknown; sqlState?: unknown; payload?: unknown };
	const sqlState = typeof candidate.sqlState === 'string' ? candidate.sqlState : undefined;
	const code =
		typeof candidate.code === 'string' && /^[A-Z]+\.[A-Z_]+$/.test(candidate.code)
			? candidate.code
			: undefined;

	if (sqlState === undefined && code === undefined) return undefined;

	return { code, sqlState, details: candidate.payload };
};

const codeOfDatabaseError = ({ code, sqlState }: DatabaseError): ErrorCode => {
	if (sqlState !== undefined) {
		const byState = SQL_STATE_TO_CODE[sqlState];
		if (byState) return byState;
		if (isUnreachable(sqlState)) return 'SERVICE_UNAVAILABLE';
	}

	if (code !== undefined) {
		const byRuntime = RUNTIME_TO_CODE[code];
		if (byRuntime) return byRuntime;
		if (code.startsWith('DRIVER.')) return 'SERVICE_UNAVAILABLE';
	}

	return 'INTERNAL';
};

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
	private readonly logger = new Logger(AllExceptionsFilter.name);

	catch(exception: unknown, host: ArgumentsHost): void {
		const ctx = host.switchToHttp();
		const response = ctx.getResponse<NodeResponse>();
		const request = ctx.getRequest<NodeRequest>();

		const { status, body } = this.describe(exception);
		const line = `${request.method} ${request.url} -> ${status} [${body.error.code}]`;

		if (status === HttpStatus.SERVICE_UNAVAILABLE) {
			// Retryable by design: one line with the cause chain that names the hop that timed out,
			// not a stack that makes a transient dependency failure read like a bug in this route.
			const detail = exception instanceof HttpException ? exception.message : reasonOf(exception);
			this.logger.warn(`${line}: ${detail}`);
		} else if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
			this.logger.error(line, exception instanceof Error ? exception.stack : String(exception));
		}

		response.status(status).json(body);
	}

	private describe(exception: unknown): { status: number; body: ApiFailure } {
		if (exception instanceof HttpException) {
			return this.fromHttpException(exception);
		}

		const databaseError = asDatabaseError(exception);
		if (databaseError) {
			const code = codeOfDatabaseError(databaseError);
			return {
				status: ERRORS[code].status,
				body: defaultBody({ code, details: databaseError.details }),
			};
		}

		// A driver connection failure carries no SQLSTATE: the socket never reached a server to
		// be given one. Retrying is the answer, so it reads as unavailable, not as a bug.
		if (SqlConnectionError.is(exception))
			return {
				status: ERRORS.SERVICE_UNAVAILABLE.status,
				body: defaultBody({ code: 'SERVICE_UNAVAILABLE' }),
			};

		return { status: HttpStatus.INTERNAL_SERVER_ERROR, body: defaultBody({ code: 'INTERNAL' }) };
	}

	private fromHttpException(exception: HttpException): { status: number; body: ApiFailure } {
		const status = exception.getStatus();
		const payload = exception.getResponse();
		const record =
			typeof payload === 'object' && payload !== null ? (payload as Record<string, unknown>) : {};

		const code = (record.code as ErrorCode | undefined) ?? STATUS_TO_CODE[status] ?? 'INTERNAL';

		return {
			status,
			body: {
				error: {
					code,
					message: this.readMessage({ raw: record.message ?? record.error, code }),
					details: record.details as FieldError[] | undefined,
				},
			},
		};
	}

	private readMessage({ raw, code }: { raw: unknown; code: ErrorCode }): string {
		if (typeof raw === 'string' && raw.length > 0) return raw;
		if (Array.isArray(raw) && raw.every((item) => typeof item === 'string')) {
			return raw.join('; ');
		}
		return ERRORS[code].message;
	}
}
