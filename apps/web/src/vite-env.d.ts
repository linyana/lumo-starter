interface ImportMetaEnv {
	readonly VITE_API_BASE_URL?: string;
	readonly VITE_DESIGN?: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
