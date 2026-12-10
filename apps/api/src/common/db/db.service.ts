import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import postgres, {
	type PostgresClient,
	type PostgresQueryMembers,
	type PostgresTransactionContext,
	type PostgresTransactionOptions,
} from '@prisma/orm-postgres/runtime';
import pg from 'pg';
import type { Contract } from '../../prisma/contract.js';
import { DB_CONNECT_RETRY, DB_POOL, DB_TRANSACTION } from '../config/runtime/index.js';
import { contract } from './contract.js';

const logger = new Logger('DbService');

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

const endpointOf = (url: string): string => {
	try {
		const { hostname, port } = new URL(url);
		return `${hostname}:${port || '5432'}`;
	} catch {
		return 'DATABASE_URL';
	}
};

/** Prisma's driver keeps the code on a wrapper whose own message is empty, and Node's DNS fallback
 * chain hides the real reason (`ECONNREFUSED`, `ETIMEDOUT`) one or two `cause` hops down. */
const reasonOf = (error: unknown): string => {
	const reasons: string[] = [];
	for (let current = error; current instanceof Error; current = current.cause) {
		if (current.message) reasons.push(current.message);
		if (current instanceof AggregateError) {
			for (const attempt of current.errors) {
				if (attempt instanceof Error && attempt.message && !reasons.includes(attempt.message)) {
					reasons.push(attempt.message);
				}
			}
		}
	}
	if (reasons.length > 0) return reasons.join('; ');
	return error instanceof Error ? error.name : String(error);
};

/**
 * The client, a transaction, and the slices of each a helper relies on. A helper takes the slice it
 * needs rather than `DbClient` so the same one accepts either.
 */
export type DbClient = PostgresClient<Contract>;
export type Tx = PostgresTransactionContext<Contract>;
export type Db = PostgresQueryMembers<Contract>;
export type OrmSource = Pick<Db, 'orm'>;
export type RawSource = Pick<Db, 'raw' | 'sql' | 'query'>;
export type Queryable = OrmSource & RawSource;

@Injectable()
export class DbService implements OnModuleInit, OnModuleDestroy {
	readonly client: DbClient;
	readonly orm: Db['orm'];
	readonly #endpoint: string;

	constructor(config: ConfigService) {
		const connectionString = config.getOrThrow<string>('DATABASE_URL');
		this.#endpoint = endpointOf(connectionString);

		const pool = new pg.Pool({
			connectionString,
			...DB_POOL,
		});

		// An idle client dying (database restart, network blip) is otherwise silent.
		pool.on('error', (err: Error) => {
			logger.warn(`Database client error: ${err.message}`);
		});

		this.client = postgres({ contract, pg: pool, transactionOptions: DB_TRANSACTION });
		this.orm = this.client.orm;
	}

	transaction<R>(fn: (tx: Tx) => PromiseLike<R>, options?: PostgresTransactionOptions): Promise<R> {
		return this.client.transaction(fn, options);
	}

	/** A query that must reach the server without touching a model, such as a liveness ping. */
	async ping(): Promise<void> {
		const probe = this.client.raw.sql`SELECT 1 AS ok`.returnsRow({ ok: 'pg/int4@1' }).build();
		await this.client.query(probe);
	}

	/**
	 * The client binds to the pool without opening a socket, so the first real connection is the
	 * probe below: that is the step worth retrying while Docker's port forwarder wakes up.
	 */
	async onModuleInit(): Promise<void> {
		await this.client.connect();
		await this.#connectWithRetry();
		logger.log('Connected to PostgreSQL');
	}

	async #connectWithRetry(): Promise<void> {
		for (let attempt = 1; ; attempt++) {
			try {
				await this.ping();
				return;
			} catch (error) {
				const reason = reasonOf(error);
				if (attempt >= DB_CONNECT_RETRY.attempts) {
					throw new Error(
						`PostgreSQL at ${this.#endpoint} was unreachable after ${DB_CONNECT_RETRY.attempts} attempts`,
						{ cause: error },
					);
				}

				const delay = DB_CONNECT_RETRY.backoffMs * attempt;
				logger.warn(
					`Connection attempt ${attempt}/${DB_CONNECT_RETRY.attempts} to ${this.#endpoint} failed (${reason}); retrying in ${delay} ms`,
				);
				await sleep(delay);
			}
		}
	}

	async onModuleDestroy(): Promise<void> {
		await this.client.close();
	}
}
