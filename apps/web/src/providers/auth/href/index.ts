import { workspaceHref } from '@/lib';
import { useAuth } from '../session';

/** Every link inside a workspace is built here, so the shape of that URL is spelled once. */
export const useWorkspaceHref = (): ((path?: string) => string) => {
	const { workspace } = useAuth();

	return (path) => (workspace === null ? '/' : workspaceHref({ slug: workspace.slug, path }));
};
