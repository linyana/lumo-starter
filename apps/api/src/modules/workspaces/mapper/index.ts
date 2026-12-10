import type { Workspace as WireWorkspace } from '@lumo/shared';

export const workspaceWireFields = ['id', 'slug', 'name'] as const;

export type WorkspaceWireRow = {
	id: string;
	slug: string;
	name: string;
};

export const toWireWorkspace = (row: WorkspaceWireRow): WireWorkspace => ({
	id: row.id,
	slug: row.slug,
	name: row.name,
});
