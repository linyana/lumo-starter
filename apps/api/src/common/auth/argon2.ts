import { randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { dlopen } from 'node:process';
import { promisify } from 'node:util';
import { deserialize, serialize } from '@phc/format';

type Argon2Options = {
	raw?: boolean;
	salt?: Buffer;
	secret?: Buffer;
	associatedData?: Buffer;
	hashLength?: number;
	timeCost?: number;
	memoryCost?: number;
	parallelism?: number;
	type?: number;
	version?: number;
};

type NativeHashInput = {
	data: Buffer;
	hashLength: number;
	m: number;
	p: number;
	password: Buffer;
	salt: Buffer;
	secret: Buffer;
	t: number;
	type: number;
	version: number;
};

type NativeBinding = { hash: (input: NativeHashInput) => Promise<Buffer> };
type Argon2Like = {
	hash: {
		(password: Buffer | string, options: Argon2Options & { raw: true }): Promise<Buffer>;
		(password: Buffer | string, options?: Argon2Options): Promise<string>;
	};
	verify: (
		digest: string,
		password: Buffer | string,
		options?: { secret?: Buffer },
	) => Promise<boolean>;
	needsRehash: (digest: string, options?: Argon2Options) => boolean;
};

const require = createRequire(import.meta.url);
const entryDir = path.dirname(path.resolve(process.argv[1] ?? 'dist/main.js'));
const nativeFile = path.join(entryDir, 'native', 'argon2.node');
const native: NativeBinding | undefined = existsSync(nativeFile)
	? loadNative(nativeFile)
	: undefined;
const fallback: Argon2Like | undefined = native ? undefined : require('argon2');

function loadNative(file: string): NativeBinding {
	const mod = { exports: {} as NativeBinding };
	dlopen(mod, file);
	return mod.exports;
}

const generateSalt = promisify(randomBytes);

const argon2d = 0;
const argon2i = 1;
const argon2id = 2;

const types = Object.freeze({ argon2d, argon2i, argon2id });
const names: Record<number, string> = {
	[argon2d]: 'argon2d',
	[argon2i]: 'argon2i',
	[argon2id]: 'argon2id',
};

const defaults = {
	hashLength: 32,
	memoryCost: 1 << 16,
	parallelism: 4,
	timeCost: 3,
	type: argon2id,
	version: 0x13,
};

function hash(password: Buffer | string, options: Argon2Options & { raw: true }): Promise<Buffer>;
function hash(password: Buffer | string, options?: Argon2Options): Promise<string>;
async function hash(
	password: Buffer | string,
	options: Argon2Options = {},
): Promise<Buffer | string> {
	if (!native) return fallback!.hash(password, options);

	const { raw, salt: providedSalt, ...rest } = { ...defaults, ...options };

	if (rest.hashLength > 2 ** 32 - 1) throw new RangeError('Hash length is too large');
	if (rest.memoryCost > 2 ** 32 - 1) throw new RangeError('Memory cost is too large');
	if (rest.timeCost > 2 ** 32 - 1) throw new RangeError('Time cost is too large');
	if (rest.parallelism > 2 ** 24 - 1) throw new RangeError('Parallelism is too large');

	const salt = providedSalt ?? (await generateSalt(16));
	const {
		hashLength,
		secret = Buffer.alloc(0),
		type,
		version,
		memoryCost: m,
		timeCost: t,
		parallelism: p,
		associatedData: data = Buffer.alloc(0),
	} = rest;

	const result = await native.hash({
		data,
		hashLength,
		m,
		p,
		password: Buffer.from(password),
		salt,
		secret,
		t,
		type,
		version,
	});
	if (raw) return result;

	const params: Record<string, number | Buffer> = { m, t, p };
	if (data.byteLength > 0) params.data = data;

	return serialize({
		hash: result,
		id: names[type]!,
		params,
		salt,
		version,
	});
}

function needsRehash(digest: string, options: Argon2Options = {}) {
	if (!native) return fallback!.needsRehash(digest, options);

	const { memoryCost, timeCost, parallelism, version } = { ...defaults, ...options };
	const parsed = deserialize(digest) as {
		version?: string | number;
		params: Record<string, string>;
	};
	return (
		Number(parsed.version) !== Number(version) ||
		Number(parsed.params.m) !== Number(memoryCost) ||
		Number(parsed.params.t) !== Number(timeCost) ||
		Number(parsed.params.p) !== Number(parallelism)
	);
}

async function verify(
	digest: string,
	password: Buffer | string,
	options: { secret?: Buffer } = {},
) {
	if (!native) return fallback!.verify(digest, password, options);

	const parsed = deserialize(digest) as {
		id: string;
		version?: number | string;
		params: { m: string; t: string; p: string; data?: string };
		salt: Buffer;
		hash: Buffer;
	};
	if (!(parsed.id in types)) return false;

	const {
		version = 0x10,
		params: { m, t, p, data = '' },
		salt,
		hash: actual,
	} = parsed;
	const { secret = Buffer.alloc(0) } = options;

	const expected = await native.hash({
		data: Buffer.from(data, 'base64'),
		hashLength: actual.byteLength,
		m: Number(m),
		p: Number(p),
		password: Buffer.from(password),
		salt,
		secret,
		t: Number(t),
		type: types[parsed.id as keyof typeof types],
		version: Number(version),
	});
	return timingSafeEqual(expected, actual);
}

export default { hash, verify, needsRehash };
