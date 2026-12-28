import { afterEach, describe, expect, it, vi } from 'vitest';
import { modelsFrom, modelsUrls, probeHeaders, probeProvider } from './index.js';

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('modelsUrls', () => {
	it('appends /models to a versioned base URL', () => {
		expect(modelsUrls({ baseUrl: 'https://api.openai.com/v1/' })).toEqual([
			'https://api.openai.com/v1/models',
		]);
		expect(
			modelsUrls({ baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai' }),
		).toEqual(['https://generativelanguage.googleapis.com/v1beta/openai/models']);
	});

	it('tries /v1/models first when the base URL has no version segment', () => {
		expect(modelsUrls({ baseUrl: 'https://api.anthropic.com' })).toEqual([
			'https://api.anthropic.com/v1/models',
			'https://api.anthropic.com/models',
		]);
	});
});

describe('probeHeaders', () => {
	it('sends a bearer token on OpenAI-compatible protocols', () => {
		expect(probeHeaders({ protocol: 'chat', apiKey: 'sk-test' })).toMatchObject({
			authorization: 'Bearer sk-test',
		});
	});

	it('sends Anthropic headers on the anthropic protocol', () => {
		expect(probeHeaders({ protocol: 'anthropic', apiKey: 'sk-test' })).toMatchObject({
			'x-api-key': 'sk-test',
			'anthropic-version': '2023-06-01',
		});
	});

	it('sends no auth header without a key', () => {
		expect(probeHeaders({ protocol: 'chat' })).toEqual({ accept: 'application/json' });
	});
});

describe('modelsFrom', () => {
	it('reads an OpenAI-style list and keeps names that add something', () => {
		const models = modelsFrom(
			JSON.stringify({
				data: [
					{ id: 'gpt-5', name: 'gpt-5' },
					{ id: 'gpt-5-mini', name: 'GPT-5 mini' },
				],
			}),
		);
		expect(models).toEqual([{ id: 'gpt-5' }, { id: 'gpt-5-mini', name: 'GPT-5 mini' }]);
	});

	it('reads a Gemini-style list and strips the models/ prefix', () => {
		const models = modelsFrom(
			JSON.stringify({
				models: [{ name: 'models/gemini-3-pro', displayName: 'Gemini 3 Pro' }],
			}),
		);
		expect(models).toEqual([{ id: 'gemini-3-pro', name: 'Gemini 3 Pro' }]);
	});

	it('drops duplicates', () => {
		expect(modelsFrom(JSON.stringify({ data: [{ id: 'a' }, { id: 'a' }] }))).toEqual([{ id: 'a' }]);
	});
});

describe('probeProvider', () => {
	it('falls through a 404 path to the next candidate', async () => {
		const calls: string[] = [];
		vi.stubGlobal('fetch', async (url: string) => {
			calls.push(url);
			if (url.endsWith('/v1/models')) return new Response('not found', { status: 404 });
			return new Response(JSON.stringify({ data: [{ id: 'model-a' }] }), { status: 200 });
		});

		await expect(
			probeProvider({ protocol: 'chat', baseUrl: 'https://relay.example.com' }),
		).resolves.toEqual([{ id: 'model-a' }]);
		expect(calls).toEqual([
			'https://relay.example.com/v1/models',
			'https://relay.example.com/models',
		]);
	});

	it('surfaces the vendor error message on a rejected key', async () => {
		vi.stubGlobal('fetch', async () => {
			return new Response(JSON.stringify({ error: { message: 'Invalid API key' } }), {
				status: 401,
			});
		});

		await expect(
			probeProvider({ protocol: 'chat', baseUrl: 'https://api.openai.com/v1', apiKey: 'bad' }),
		).rejects.toThrow('Invalid API key');
	});
});
