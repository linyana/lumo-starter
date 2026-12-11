import { Logger } from '@nestjs/common';
import type { ActivityEndedResult, SqlMiddleware } from '@prisma/orm-family-sql/runtime';

const logger = new Logger('QueryMetrics');

/** A statement is worth a line once it costs more than this; the percentile window tells the rest. */
const SLOW_MS = 200;

/** Percentiles over the recent past, not over all time: an hour-old spike should not decide today. */
const WINDOW = 512;

const recent: number[] = [];
let observed = 0;
let failed = 0;
let slow = 0;
let cursor = 0;

export type QuerySnapshot = {
	observed: number;
	failed: number;
	slow: number;
	p50: number;
	p95: number;
	p99: number;
	max: number;
};

const percentile = ({ sorted, fraction }: { sorted: number[]; fraction: number }): number =>
	sorted[Math.min(sorted.length - 1, Math.floor(fraction * sorted.length))] ?? 0;

export const querySnapshot = (): QuerySnapshot => {
	const sorted = [...recent].sort((left, right) => left - right);
	const last = sorted[sorted.length - 1] ?? 0;

	return {
		observed,
		failed,
		slow,
		p50: percentile({ sorted, fraction: 0.5 }),
		p95: percentile({ sorted, fraction: 0.95 }),
		p99: percentile({ sorted, fraction: 0.99 }),
		max: last,
	};
};

/**
 * Installed by the client, not by a feature: every statement any repository writes is measured the
 * same way, and nobody has to remember to instrument a new query.
 */
export const queryMetrics: SqlMiddleware = {
	name: 'query-metrics',
	async activityEnded(activity, result: ActivityEndedResult): Promise<void> {
		if (result.kind !== 'statement') return;

		observed += 1;
		recent[cursor] = result.latencyMs;
		cursor = (cursor + 1) % WINDOW;

		if (result.outcome === 'failed') failed += 1;

		if (result.latencyMs < SLOW_MS) return;

		slow += 1;
		const rows = result.returns === 'rows' ? `, ${result.rowCount} rows` : '';
		// The plan the hook is given is the framework's marker; the SQL family's own carries the text.
		const stated = 'plan' in activity ? (activity.plan as { sql?: unknown }).sql : undefined;
		const sql = typeof stated === 'string' ? stated.slice(0, 400) : 'unrendered statement';

		logger.warn(`${result.latencyMs} ms (${result.outcome}${rows}): ${sql}`);
	},
};
