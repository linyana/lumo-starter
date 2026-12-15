import { SqlConnectionError } from '@prisma/orm-family-sql/errors';

export type GateSnapshot = {
	readonly checkedOut: number;
	readonly waiting: number;
};

export type AcquireGateOptions = {
	readonly max: number;
	readonly acquireTimeoutMillis: number;
};

type Waiter = {
	readonly grant: () => void;
	readonly fail: (error: Error) => void;
	readonly timer: NodeJS.Timeout;
};

/**
 * Counts the connections callers hold and parks the rest up to a deadline. pg-pool spends one
 * `connectionTimeoutMillis` on both waiting for a free client and opening a new one; the gate
 * separates them so a saturated pool still fails fast without capping the TCP/startup handshake.
 */
export class AcquireGate {
	readonly #max: number;
	readonly #acquireTimeoutMillis: number;
	#checkedOut = 0;
	#closedReason: SqlConnectionError | undefined;
	readonly #waiters: Waiter[] = [];

	constructor(options: AcquireGateOptions) {
		this.#max = options.max;
		this.#acquireTimeoutMillis = options.acquireTimeoutMillis;
	}

	get snapshot(): GateSnapshot {
		return { checkedOut: this.#checkedOut, waiting: this.#waiters.length };
	}

	/** Resolves with an idempotent release; rejects when no slot frees before the deadline. */
	acquire(): Promise<() => void> {
		if (this.#closedReason) return Promise.reject(this.#closedReason);

		if (this.#checkedOut < this.#max) {
			this.#checkedOut += 1;
			return Promise.resolve(this.#releaser());
		}

		return new Promise((resolve, reject) => {
			const waiter: Waiter = {
				grant: () => {
					clearTimeout(waiter.timer);
					resolve(this.#releaser());
				},
				fail: (error) => {
					clearTimeout(waiter.timer);
					reject(error);
				},
				timer: setTimeout(() => {
					const index = this.#waiters.indexOf(waiter);
					if (index !== -1) this.#waiters.splice(index, 1);
					reject(
						new SqlConnectionError(
							`No Postgres connection became available within ${this.#acquireTimeoutMillis} ms (pool max ${this.#max})`,
							{ transient: true },
						),
					);
				}, this.#acquireTimeoutMillis),
			};

			this.#waiters.push(waiter);
		});
	}

	/** Fails everyone still waiting; later acquisitions fail with the same reason. */
	close(error: SqlConnectionError): void {
		if (this.#closedReason) return;
		this.#closedReason = error;
		for (const waiter of this.#waiters.splice(0)) waiter.fail(error);
	}

	#releaser(): () => void {
		let released = false;
		return () => {
			if (released) return;
			released = true;
			this.#releaseSlot();
		};
	}

	#releaseSlot(): void {
		const waiter = this.#waiters.shift();
		if (waiter) {
			waiter.grant();
			return;
		}
		this.#checkedOut -= 1;
	}
}
