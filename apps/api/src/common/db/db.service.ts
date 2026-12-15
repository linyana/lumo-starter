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
import { reasonOf } from '../errors/reason/index.js';
import { dbConfigOf, endpointOf, poolOptionsOf, type DbConfig } from './config/index.js';
import { contract } from './contract.js';
import { queryMetrics } from './metrics/index.js';
import { DbPool, type DbPoolSnapshot } from './pool/index.js';

const logger = new Logger('DbService');

const MAX_RETRY_DELAY_MS = 5_000;

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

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
	/** The pool is ours, not the driver's: it lets the two timeouts stay independent and exposes
	 * the counters `/api/health` reports. Connections still start with the session settings in
	 * their startup packet, so no statement pays a round trip to apply them and no proxy can lose
	 * them. */
	readonly client: DbClient;
	readonly orm: Db['orm'];
	readonly #pool: DbPool;
	readonly #config: DbConfig;
	readonly #endpoint: string;

	constructor(config: ConfigService) {
		this.#config = dbConfigOf(config.getOrThrow<string>('DATABASE_URL'));
		this.#endpoint = endpointOf(this.#config.url);
		this.#pool = new DbPool(poolOptionsOf(this.#config));
		this.client = postgres({
			contract,
			pg: this.#pool.pool,
			transactionOptions: { timeout: this.#config.transactionTimeoutMillis },
			middleware: [queryMetrics],
		});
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

	poolSnapshot(): DbPoolSnapshot {
		return this.#pool.snapshot;
	}

	/**
	 * The client connects once and stays bound: a failed `connect()` leaves it unable to retry, so
	 * the wait for a server that is still starting up happens on a throwaway connection.
	 */
	async onModuleInit(): Promise<void> {
		await this.#waitForServer();
		await this.client.connect();
		await this.ping();

		const snapshot = this.#pool.snapshot;
		logger.log(
			`Connected to PostgreSQL at ${this.#endpoint} (pool max ${snapshot.max}, connect timeout ${this.#config.pool.connectTimeoutMillis} ms, acquire timeout ${this.#config.pool.acquireTimeoutMillis} ms)`,
		);
	}

	async #waitForServer(): Promise<void> {
		const { attempts, baseDelayMillis } = this.#config.retry;

		for (let attempt = 1; ; attempt++) {
			const probe = new pg.Client({
				connectionString: this.#config.url,
				connectionTimeoutMillis: this.#config.pool.connectTimeoutMillis,
			});

			try {
				await probe.connect();
				await probe.query('SELECT 1');
				return;
			} catch (error) {
				if (attempt >= attempts) {
					throw new Error(
						`PostgreSQL at ${this.#endpoint} was unreachable after ${attempts} attempts`,
						{ cause: error },
					);
				}

				const delay = Math.min(baseDelayMillis * 2 ** (attempt - 1), MAX_RETRY_DELAY_MS);
				logger.warn(
					`Connection attempt ${attempt}/${attempts} to ${this.#endpoint} failed (${reasonOf(error)}); retrying in ${delay} ms`,
				);
				await sleep(delay);
			} finally {
				await probe.end().catch(() => undefined);
			}
		}
	}

	async onModuleDestroy(): Promise<void> {
		await this.client.close();
		await this.#pool.close();
	}
}
