import { useCallback } from 'react';
import { workspaceHref } from '@/lib';
import { useAuth } from '../session/context';

/** Every link inside a workspace is built here, so the shape of that URL is spelled once. */
export const useWorkspaceHref = (): ((path?: string) => string) => {
	const { workspace } = useAuth();
	const slug = workspace?.slug ?? null;

	return useCallback(
		(path?: string) => (slug === null ? '/' : workspaceHref({ slug, path })),
		[slug],
	);
};
