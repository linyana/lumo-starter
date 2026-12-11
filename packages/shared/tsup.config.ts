import { defineConfig } from 'tsup';

/** Declarations are what `build` costs; `pnpm dev` watches JS only so a save never waits on them. */
const watching = process.argv.includes('--watch');

export default defineConfig({
	entry: ['src/index.ts'],
	format: ['esm'],
	dts: !watching,
	sourcemap: true,
	target: 'es2024',
	silent: true,
	treeshake: true,
});
