import type { CreateWorkspaceInput, Workspace } from '@lumo/shared';
import { api } from '@/lib';

const create = (input: CreateWorkspaceInput): Promise<Workspace> =>
	api
		.post<{ workspace: Workspace }>({ url: '/workspaces', body: input })
		.then((payload) => payload.workspace);

export const workspacesApi = { create };
