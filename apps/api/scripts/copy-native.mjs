import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const argon2Dir = path.dirname(require.resolve('argon2/package.json'));

const prebuilds = {
	'darwin-arm64': 'darwin-arm64/argon2.armv8.glibc.node',
	'linux-arm64': 'linux-arm64/argon2.armv8.glibc.node',
	'linux-x64': 'linux-x64/argon2.glibc.node',
	'win32-x64': 'win32-x64/argon2.glibc.node',
};

const key = `${process.platform}-${process.arch}`;
const prebuild = prebuilds[key];
if (!prebuild) {
	throw new Error(`No argon2 prebuild mapping for ${key}`);
}

const outDir = path.resolve('dist/native');
mkdirSync(outDir, { recursive: true });
copyFileSync(path.join(argon2Dir, 'prebuilds', prebuild), path.join(outDir, 'argon2.node'));
