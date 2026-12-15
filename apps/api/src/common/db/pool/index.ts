import { Logger } from '@nestjs/common';
import { createPgPool } from '@prisma/orm-target-postgres/driver';
import postgresTarget from '@prisma/orm-target-postgres/target/runtime';
import { SqlConnectionError } from '@prisma/orm-family-sql/errors';
import type { Pool, PoolClient, PoolConfig } from 'pg';
import { reasonOf } from '../../errors/reason/index.js';
import { AcquireGate, type GateSnapshot } from '../gate/index.js';

const logger = new Logger('DbPool');

export type DbPoolOptions = PoolConfig & {
	readonly max: number;
	readonly acquireTimeoutMillis: number;
	readonly sessionSettings: Readonly<Record<string, string>>;
};

export type DbPoolSnapshot = {
	readonly max: number;
	readonly total: number;
	readonly idle: number;
} & GateSnapshot;

const closingError = (): SqlConnectionError =>
	new SqlConnectionError('The Postgres pool is closing', { transient: true });

type CheckoutCallback = (
	error: Error | undefined,
	client: PoolClient | undefined,
	release: (error?: Error | boolean) => void,
) => void;

/**
 * Owns a pg pool whose checkout is gated: `connectionTimeoutMillis` only bounds opening a new
 * connection (the handshake), while waiting for a checked-out one to come back is bounded by
 * `acquireTimeoutMillis`. pg-pool itself spends one value on both.
 *
 * The underlying pool comes from Prisma's own `createPgPool`, so every session starts with the
 * target's settings plus ours in its startup packet and the driver has no per-checkout `set_config`
 * to send.
 */
export class DbPool {
	readonly pool: Pool;
	readonly #max: number;
	readonly #gate: AcquireGate;
	#closing: Promise<void> | undefined;

	constructor(options: DbPoolOptions) {
		const { acquireTimeoutMillis, sessionSettings, ...poolConfig } = options;
		this.#max = poolConfig.max;
		this.#gate = new AcquireGate({ max: poolConfig.max, acquireTimeoutMillis });
		this.pool = createPgPool(poolConfig, {
			...(postgresTarget.sessionSettings ?? {}),
			...sessionSettings,
		});
		this.#gatePool();
		this.pool.on('error', (error: Error) => {
			logger.warn(`Idle Postgres connection lost (${reasonOf(error)})`);
		});
	}

	get snapshot(): DbPoolSnapshot {
		return {
			max: this.#max,
			total: this.pool.totalCount,
			idle: this.pool.idleCount,
			...this.#gate.snapshot,
		};
	}

	/** Stops new checkouts, fails the ones already waiting, and drains the open connections. */
	close(): Promise<void> {
		this.#gate.close(closingError());
		this.#closing ??= this.pool.end();
		return this.#closing;
	}

	#gatePool(): void {
		const connect = this.pool.connect.bind(this.pool) as () => Promise<PoolClient>;

		this.pool.connect = ((callback?: CheckoutCallback) => {
			if (callback !== undefined) {
				void this.#checkout(connect).then(
					(client) => callback(undefined, client, (error) => client.release(error)),
					(error: unknown) =>
						callback(
							error instanceof Error ? error : new Error(String(error)),
							undefined,
							() => {},
						),
				);
				return;
			}
			return this.#checkout(connect);
		}) as Pool['connect'];
	}

	async #checkout(connect: () => Promise<PoolClient>): Promise<PoolClient> {
		const releaseSlot = await this.#gate.acquire();
		let client: PoolClient;

		try {
			client = await connect();
		} catch (error) {
			releaseSlot();
			throw error;
		}

		return this.#track({ client, releaseSlot });
	}

	/** pg resets `client.release` on every checkout; wrap this checkout's copy so the slot frees
	 * exactly once, whether the driver returns the client or evicts it with an error. */
	#track({ client, releaseSlot }: { client: PoolClient; releaseSlot: () => void }): PoolClient {
		const releaseFromPool = client.release.bind(client);
		let released = false;

		client.release = (error?: Error | boolean) => {
			if (!released) {
				released = true;
				releaseSlot();
			}
			releaseFromPool(error);
		};

		return client;
	}
}
