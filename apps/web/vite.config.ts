import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const resolvePath = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

// Example data modules export a plain object, not a component; Fast Refresh would invalidate them
// on every edit because the object is recreated. Let updates propagate to the design page instead.
const exampleDataModule =
	/[\\/]pages[\\/]design[\\/]components[\\/]examples[\\/][^\\/]+[\\/](?:00-playground|scenario-[^\\/]+)[\\/]index\.tsx$/;

export default defineConfig({
	plugins: [react({ refreshExclude: [exampleDataModule] }), tailwindcss()],
	resolve: {
		alias: {
			'@': resolvePath('./src'),
			'@lumo/shared': resolvePath('../../packages/shared/src/index.ts'),
		},
	},
	server: {
		port: 5173,
		proxy: {
			'/api': {
				target: 'http://localhost:3000',
				changeOrigin: false,
			},
		},
		fs: {
			allow: [resolvePath('../..')],
		},
	},
});
