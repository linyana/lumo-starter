import {
	defaultAvatarDescriptor,
	parseAvatarDescriptor,
	WORKSPACE_AVATAR_STYLES,
	type Workspace as WireWorkspace,
} from '@lumo/shared';
import type { ResultType } from '@prisma/orm-postgres/components/runtime';
import type { Db } from '../../../common/db/db.service.js';
import type { Plain } from '../../../common/db/plain/index.js';

export const workspaceRow = (workspace: Pick<Db['orm']['public']['Workspace'], 'select'>) =>
	workspace.select('id', 'slug', 'name', 'avatar');

export type WorkspaceRow = Plain<ResultType<ReturnType<typeof workspaceRow>>>;

const avatarOf = (row: WorkspaceRow): string => {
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

export const toWireWorkspace = (row: WorkspaceRow): WireWorkspace => ({
	id: row.id,
	slug: row.slug,
	name: row.name,
	avatar: avatarOf(row),
});
