import type { CreateWorkspaceInput, UpdateWorkspaceInput, Workspace } from '@lumo/shared';
import { api } from '@/lib';

const create = (input: CreateWorkspaceInput): Promise<Workspace> =>
	api
		.post<{ workspace: Workspace }>({ url: '/workspaces', body: input })
		.then((payload) => payload.workspace);

const update = ({ id, ...input }: UpdateWorkspaceInput & { id: string }): Promise<Workspace> =>
	api
		.patch<{ workspace: Workspace }>({ url: `/workspaces/${id}`, body: input })
		.then((payload) => payload.workspace);

export const workspacesApi = { create, update };
