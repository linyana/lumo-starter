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
import { DB_POOL, DB_TRANSACTION } from '../config/runtime/index.js';
import { contract } from './contract.js';

const logger = new Logger('PrismaService');

export type Tx = PostgresTransactionContext<Contract>;

/**
 * The client, a transaction, and the slices of each a helper relies on. A helper takes the slice it
 * needs rather than `DbClient` so the same one accepts either.
 */
export type DbClient = PostgresClient<Contract>;
export type Db = PostgresQueryMembers<Contract>;
export type OrmSource = Pick<Db, 'orm'>;
export type RawSource = Pick<Db, 'raw' | 'sql' | 'query'>;
export type Queryable = OrmSource & RawSource;

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
	readonly client: DbClient;
	readonly orm: Db['orm'];

	constructor(config: ConfigService) {
		const pool = new pg.Pool({
			connectionString: config.getOrThrow<string>('DATABASE_URL'),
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

	async onModuleInit(): Promise<void> {
		await this.client.connect();
		await this.ping();
		logger.log('Connected to PostgreSQL');
	}

	async onModuleDestroy(): Promise<void> {
		await this.client.close();
	}
}
