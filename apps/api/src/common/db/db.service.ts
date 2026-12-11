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
import { DB_CONNECT_RETRY, DB_POOL, DB_SESSION, DB_TRANSACTION } from '../config/runtime/index.js';
import { contract } from './contract.js';
import { queryMetrics } from './metrics/index.js';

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

/** pg reads `options` out of the connection string and sends it in the startup packet. */
const withStartupOptions = ({
	url,
	settings,
}: {
	url: string;
	settings: Record<string, number | string>;
}): string => {
	const startup = Object.entries(settings)
		.map(([name, value]) => `-c ${name}=${String(value).replace(/[\\ ]/g, '\\$&')}`)
		.join(' ');
	const parsed = new URL(url);
	const given = parsed.searchParams.get('options');
	parsed.searchParams.set('options', given === null ? startup : `${given} ${startup}`);
	return parsed.toString();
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
	/** The pool is the driver's: it opens connections with the startup settings above, so no
	 * statement pays for a round trip to re-apply them, and no proxy can lose them. */
	readonly client: DbClient;
	readonly orm: Db['orm'];
	readonly #url: string;
	readonly #endpoint: string;

	constructor(config: ConfigService) {
		this.#url = config.getOrThrow<string>('DATABASE_URL');
		this.#endpoint = endpointOf(this.#url);

		this.client = postgres({
			contract,
			url: withStartupOptions({ url: this.#url, settings: DB_SESSION }),
			poolOptions: DB_POOL,
			transactionOptions: DB_TRANSACTION,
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

	/**
	 * The client connects once and stays bound: a failed `connect()` leaves it unable to retry, so
	 * the wait for a server that is still starting up happens on a throwaway connection.
	 */
	async onModuleInit(): Promise<void> {
		await this.#waitForServer();
		await this.client.connect();
		logger.log('Connected to PostgreSQL');
	}

	async #waitForServer(): Promise<void> {
		for (let attempt = 1; ; attempt++) {
			const probe = new pg.Client({
				connectionString: this.#url,
				connectionTimeoutMillis: DB_POOL.connectionTimeoutMillis,
			});

			try {
				await probe.connect();
				await probe.query('SELECT 1');
				return;
			} catch (error) {
				if (attempt >= DB_CONNECT_RETRY.attempts) {
					throw new Error(
						`PostgreSQL at ${this.#endpoint} was unreachable after ${DB_CONNECT_RETRY.attempts} attempts`,
						{ cause: error },
					);
				}

				const delay = DB_CONNECT_RETRY.backoffMs * attempt;
				logger.warn(
					`Connection attempt ${attempt}/${DB_CONNECT_RETRY.attempts} to ${this.#endpoint} failed (${reasonOf(error)}); retrying in ${delay} ms`,
				);
				await sleep(delay);
			} finally {
				await probe.end().catch(() => undefined);
			}
		}
	}

	async onModuleDestroy(): Promise<void> {
		await this.client.close();
	}
}
