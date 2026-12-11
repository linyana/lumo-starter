/**
 * A load probe for the numbers a capacity decision needs: requests per second, latency percentiles and
 * how many requests the API refused. Dependency-free on purpose — `node --import tsx perf/load.ts`.
 *
 *   API_DELAY_MS=0 pnpm --filter @lumo/api dev        # a delay would cap every run at 1 request/s
 *   pnpm --filter @lumo/api perf
 *
 * Override with env: BASE_URL, EMAIL, PASSWORD, CONCURRENCY, DURATION_S, PATHS.
 */

const BASE_URL = process.env['BASE_URL'] ?? 'http://localhost:3000';
const EMAIL = process.env['EMAIL'] ?? 'owner@lumo.dev';
const PASSWORD = process.env['PASSWORD'] ?? 'Owner1234';
const CONCURRENCY = Number(process.env['CONCURRENCY'] ?? 20);
const DURATION_S = Number(process.env['DURATION_S'] ?? 10);
const PATHS = (process.env['PATHS'] ?? '/api/members?page=1&pageSize=20,/api/auth/me')
	.split(',')
	.map((path) => path.trim());

type Outcome = { status: number; ms: number };

const percentile = ({ sorted, fraction }: { sorted: number[]; fraction: number }): number =>
	sorted[Math.min(sorted.length - 1, Math.floor(fraction * sorted.length))] ?? 0;

const login = async (): Promise<string> => {
	const response = await fetch(`${BASE_URL}/api/auth/login`, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
	});

	if (!response.ok) throw new Error(`login failed: ${response.status} ${await response.text()}`);
	const body = (await response.json()) as { data: { accessToken: string } };
	return body.data.accessToken;
};

const health = async (): Promise<string> => {
	const response = await fetch(`${BASE_URL}/api/health`);
	const body = (await response.json()) as { queries?: unknown };
	return JSON.stringify(body.queries ?? body);
};

const worker = async ({
	token,
	deadline,
	outcomes,
	errorKinds,
}: {
	token: string;
	deadline: number;
	outcomes: Outcome[];
	errorKinds: Map<string, number>;
}): Promise<void> => {
	let index = 0;

	while (Date.now() < deadline) {
		const path = PATHS[index++ % PATHS.length]!;
		const startedAt = performance.now();

		try {
			const response = await fetch(`${BASE_URL}${path}`, {
				headers: { authorization: `Bearer ${token}` },
			});
			await response.arrayBuffer();
			outcomes.push({ status: response.status, ms: performance.now() - startedAt });
		} catch (error) {
			const code = (error as { cause?: { code?: string } }).cause?.code ?? 'network';
			errorKinds.set(code, (errorKinds.get(code) ?? 0) + 1);
			outcomes.push({ status: 0, ms: performance.now() - startedAt });
		}
	}
};

const main = async (): Promise<void> => {
	console.log(`before: ${await health()}`);

	const token = await login();
	const outcomes: Outcome[] = [];
	const errorKinds = new Map<string, number>();
	const startedAt = Date.now();
	const deadline = startedAt + DURATION_S * 1000;

	await Promise.all(
		Array.from({ length: CONCURRENCY }, () => worker({ token, deadline, outcomes, errorKinds })),
	);

	const elapsed = (Date.now() - startedAt) / 1000;
	const latencies = outcomes.map((outcome) => outcome.ms).sort((left, right) => left - right);
	const refused = outcomes.filter((outcome) => outcome.status < 200 || outcome.status >= 300);
	const byStatus = new Map<number, number>();
	for (const outcome of refused)
		byStatus.set(outcome.status, (byStatus.get(outcome.status) ?? 0) + 1);
	const reasons = [
		...[...byStatus]
			.filter(([status]) => status !== 0)
			.map(([status, count]) => `${status}×${count}`),
		...[...errorKinds].map(([code, count]) => `${code}×${count}`),
	];

	console.log(`\n${PATHS.length} paths × ${CONCURRENCY} connections for ${elapsed.toFixed(1)}s`);
	console.log(`requests ${outcomes.length} | ${(outcomes.length / elapsed).toFixed(1)}/s`);
	console.log(
		`p50 ${percentile({ sorted: latencies, fraction: 0.5 }).toFixed(0)} ms | p95 ${percentile({ sorted: latencies, fraction: 0.95 }).toFixed(0)} ms | p99 ${percentile({ sorted: latencies, fraction: 0.99 }).toFixed(0)} ms`,
	);
	console.log(
		`failures ${refused.length}${refused.length === 0 ? '' : ` (${reasons.join(', ')})`}`,
	);

	if (percentile({ sorted: latencies, fraction: 0.5 }) > 500)
		console.log('\np50 above 500 ms: check that API_DELAY_MS is 0 for the run.');

	console.log(`\nafter: ${await health()}`);
};

await main();
