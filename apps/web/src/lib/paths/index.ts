const workspaceRoot = 'workspaces';

export const workspacePath = workspaceRoot;

export const workspaceHref = ({ slug, path }: { slug: string; path?: string }): string =>
	path === undefined || path === ''
		? `/${workspaceRoot}/${slug}`
		: `/${workspaceRoot}/${slug}/${path}`;
