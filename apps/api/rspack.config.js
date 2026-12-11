/**
 * Nest's rspack defaults already ignore the optional peers it knows about
 * (`@nestjs/microservices`, `class-validator`, …). `@nestjs/terminus` reaches for
 * `@nestjs/typeorm` from a `loadPeer()` the health check never calls, and it is not on
 * that list, so the bundler is told to leave it out instead of failing the build.
 */
export default (defaults, rspack) => ({
	...defaults,
	plugins: [
		...defaults.plugins,
		new rspack.IgnorePlugin({
			resourceRegExp: /^@nestjs\/typeorm$/,
			contextRegExp: /@nestjs[\\/]terminus/,
		}),
	],
});
