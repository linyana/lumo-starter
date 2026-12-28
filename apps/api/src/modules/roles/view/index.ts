import { all, and, or } from '@prisma/orm-postgres/orm-client';
import type { OrmSource } from '../../../common/db/db.service.js';
import { visibleRoles } from '../assignments/index.js';
import { roleRow } from '../mapper/index.js';

export const roleView = ({ client, workspaceId }: { client: OrmSource; workspaceId: string }) =>
	roleRow(visibleRoles({ client, workspaceId }));

export const rolesIn = ({
	client,
	workspaceId,
	search,
	name,
}: {
	client: OrmSource;
	workspaceId: string;
	search?: string;
	name?: string;
}) =>
	roleView({ client, workspaceId }).where((role) =>
		and(
			name === undefined ? all() : role.name.ilike(`%${name}%`),
			search === undefined
				? all()
				: or(role.name.ilike(`%${search}%`), role.key.ilike(`%${search}%`)),
		),
	);
