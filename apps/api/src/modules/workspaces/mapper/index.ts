import {
	defaultAvatarDescriptor,
	parseAvatarDescriptor,
	WORKSPACE_AVATAR_STYLES,
	type Workspace as WireWorkspace,
} from '@lumo/shared';

export const workspaceWireFields = ['id', 'slug', 'name', 'avatar'] as const;

export type WorkspaceWireRow = {
	id: string;
	slug: string;
	name: string;
	avatar: string | null;
};

const avatarOf = (row: WorkspaceWireRow): string => {
	const parsed = row.avatar === null ? null : parseAvatarDescriptor(row.avatar);
	const valid =
		parsed !== null && (WORKSPACE_AVATAR_STYLES as readonly string[]).includes(parsed.style);

	return valid
		? row.avatar!
		: defaultAvatarDescriptor({
				key: `workspace:${row.slug}`,
				styles: WORKSPACE_AVATAR_STYLES,
			});
};

export const toWireWorkspace = (row: WorkspaceWireRow): WireWorkspace => ({
	id: row.id,
	slug: row.slug,
	name: row.name,
	avatar: avatarOf(row),
});
