import type {
	ProviderModelCandidate,
	ProviderProbeInput,
	ProviderProtocol,
	ProviderTestInput,
	ProviderTestResult,
} from '@lumo/shared';
import { AppException } from '../../../common/errors/app.exception.js';
import { reasonOf } from '../../../common/errors/reason/index.js';

const TIMEOUT_MS = 15_000;
const VERSIONED_PATH = /\/v\d+(?:beta)?(?:\/openai)?$/;
const GEMINI_MODEL_PREFIX = 'models/';

type RawModel = {
	id?: unknown;
	name?: unknown;
	display_name?: unknown;
	displayName?: unknown;
};

const pathOf = (url: string): string => {
	try {
		return new URL(url).pathname;
	} catch {
		return '';
	}
};

export const modelsUrls = ({ baseUrl }: { baseUrl: string }): string[] => {
	const base = baseUrl.trim().replace(/\/+$/, '');
	if (VERSIONED_PATH.test(pathOf(base))) return [`${base}/models`];
	return [`${base}/v1/models`, `${base}/models`];
};

export const probeHeaders = ({
	protocol,
	apiKey,
}: {
	protocol: ProviderProtocol;
	apiKey?: string;
}): Record<string, string> => {
	const headers: Record<string, string> = { accept: 'application/json' };
	if (apiKey === undefined || apiKey === '') return headers;

	if (protocol === 'anthropic') {
		headers['x-api-key'] = apiKey;
		headers['anthropic-version'] = '2023-06-01';
		headers.authorization = `Bearer ${apiKey}`;
	} else if (protocol === 'gemini') {
		headers['x-goog-api-key'] = apiKey;
	} else {
		headers.authorization = `Bearer ${apiKey}`;
	}

	return headers;
};

const messageOf = ({ status, body }: { status: number; body: string }): string => {
	try {
		const parsed = JSON.parse(body) as {
			error?: string | { message?: unknown };
			message?: unknown;
		};
		if (typeof parsed.error === 'string' && parsed.error !== '') return parsed.error;
		if (typeof parsed.error === 'object' && parsed.error !== null) {
			if (typeof parsed.error.message === 'string' && parsed.error.message !== '') {
				return parsed.error.message;
			}
		}
		if (typeof parsed.message === 'string' && parsed.message !== '') return parsed.message;
	} catch {}

	const trimmed = body.trim();
	return trimmed === '' ? `The vendor answered HTTP ${status}` : trimmed.slice(0, 300);
};

export const modelsFrom = (body: string): ProviderModelCandidate[] => {
	const parsed = JSON.parse(body) as { data?: unknown; models?: unknown };
	const list = Array.isArray(parsed.data)
		? parsed.data
		: Array.isArray(parsed.models)
			? parsed.models
			: [];
	const seen = new Set<string>();
	const models: ProviderModelCandidate[] = [];

	for (const item of list as RawModel[]) {
		const raw =
			typeof item.id === 'string' ? item.id : typeof item.name === 'string' ? item.name : undefined;
		if (raw === undefined || raw === '') continue;

		const id = raw.startsWith(GEMINI_MODEL_PREFIX) ? raw.slice(GEMINI_MODEL_PREFIX.length) : raw;
		if (seen.has(id)) continue;
		seen.add(id);

		const shown =
			typeof item.display_name === 'string'
				? item.display_name
				: typeof item.displayName === 'string'
					? item.displayName
					: typeof item.name === 'string' && item.name !== raw
						? item.name
						: undefined;

		models.push(shown === undefined || shown === id ? { id } : { id, name: shown });
	}

	return models;
};

const unreachable = (cause: unknown): AppException => {
	const timedOut =
		cause instanceof Error && (cause.name === 'TimeoutError' || cause.name === 'AbortError');
	return new AppException({
		code: 'BAD_REQUEST',
		message: timedOut
			? 'The vendor did not answer in time'
			: `Could not reach the endpoint: ${reasonOf(cause)}`,
	});
};

const apiBase = ({ baseUrl, fallback }: { baseUrl: string; fallback: string }): string => {
	const base = baseUrl.trim().replace(/\/+$/, '');
	return VERSIONED_PATH.test(pathOf(base)) ? base : `${base}/${fallback}`;
};

const testRequest = ({
	protocol,
	baseUrl,
	apiKey,
	model,
}: {
	protocol: ProviderProtocol;
	baseUrl: string;
	apiKey?: string;
	model: string;
}): { url: string; headers: Record<string, string>; body: unknown } => {
	const headers = { ...probeHeaders({ protocol, apiKey }), 'content-type': 'application/json' };

	if (protocol === 'anthropic') {
		const base = apiBase({ baseUrl, fallback: 'v1' });
		return {
			url: `${base}/messages`,
			headers,
			body: { model, max_tokens: 1, messages: [{ role: 'user', content: 'ping' }] },
		};
	}

	if (protocol === 'gemini') {
		const base = apiBase({ baseUrl, fallback: 'v1beta' });
		return {
			url: `${base}/models/${encodeURIComponent(model)}:generateContent`,
			headers,
			body: {
				contents: [{ parts: [{ text: 'ping' }] }],
				generationConfig: { maxOutputTokens: 1 },
			},
		};
	}

	const base = apiBase({ baseUrl, fallback: 'v1' });
	if (protocol === 'responses') {
		return {
			url: `${base}/responses`,
			headers,
			body: { model, input: 'ping', max_output_tokens: 16 },
		};
	}

	return {
		url: `${base}/chat/completions`,
		headers,
		body: {
			model,
			messages: [{ role: 'user', content: 'ping' }],
			max_tokens: 1,
			stream: false,
		},
	};
};

export const testProviderModels = async (input: ProviderTestInput): Promise<ProviderTestResult[]> =>
	Promise.all(
		input.models.map(async (modelId) => {
			const started = Date.now();
			const { url, headers, body } = testRequest({
				protocol: input.protocol,
				baseUrl: input.baseUrl,
				apiKey: input.apiKey,
				model: modelId,
			});

			try {
				const response = await fetch(url, {
					method: 'POST',
					headers,
					body: JSON.stringify(body),
					signal: AbortSignal.timeout(TIMEOUT_MS),
				});
				const ms = Date.now() - started;
				if (response.ok) return { modelId, ok: true, ms };

				return {
					modelId,
					ok: false,
					message: messageOf({ status: response.status, body: await response.text() }),
					ms,
				};
			} catch (cause) {
				const timedOut =
					cause instanceof Error && (cause.name === 'TimeoutError' || cause.name === 'AbortError');
				return {
					modelId,
					ok: false,
					message: timedOut
						? 'The vendor did not answer in time'
						: `Could not reach the endpoint: ${reasonOf(cause)}`,
					ms: Date.now() - started,
				};
			}
		}),
	);

export const probeProvider = async (
	input: ProviderProbeInput,
): Promise<ProviderModelCandidate[]> => {
	const headers = probeHeaders({ protocol: input.protocol, apiKey: input.apiKey });
	let missing: AppException | null = null;

	for (const url of modelsUrls({ baseUrl: input.baseUrl })) {
		let response: Response;
		try {
			response = await fetch(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
		} catch (cause) {
			throw unreachable(cause);
		}

		if (response.status === 404 || response.status === 405) {
			missing = new AppException({
				code: 'BAD_REQUEST',
				message: `No model list at ${url}`,
			});
			continue;
		}

		const body = await response.text();
		if (!response.ok) {
			throw new AppException({
				code: 'BAD_REQUEST',
				message: messageOf({ status: response.status, body }),
			});
		}

		try {
			return modelsFrom(body);
		} catch {
			throw new AppException({
				code: 'BAD_REQUEST',
				message: 'The endpoint did not return a model list',
			});
		}
	}

	throw (
		missing ?? new AppException({ code: 'BAD_REQUEST', message: 'The endpoint has no model list' })
	);
};
