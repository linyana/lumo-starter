import type { Member as WireMember } from '@lumo/shared';
import type { ResultType } from '@prisma/orm-postgres/components/runtime';
import { all, and, or } from '@prisma/orm-postgres/orm-client';
import type { OrmSource } from '../../../common/db/db.service.js';
import { required } from '../../../common/db/required/index.js';
import type { AuthPrincipal } from '../../../common/types/index.js';
import { roleRefRow, toRoleRef } from '../../roles/mapper/index.js';
import { memberRow, toWireMember } from '../mapper/index.js';

export const memberView = (client: OrmSource) =>
	client.orm.public.Membership.include('user', memberRow).include('assignments', (assignments) =>
		assignments.include('role', roleRefRow),
	);

export type MembershipRow = ResultType<ReturnType<typeof memberView>>;

export const toWireMemberRow = (row: MembershipRow): WireMember =>
	toWireMember({
		row: required(row.user),
		roles: row.assignments.map((assignment) => toRoleRef(required(assignment.role))),
	});

export const membersIn = ({
	client,
	principal,
	search,
	email,
}: {
	client: OrmSource;
	principal: AuthPrincipal;
	search?: string;
	email?: string;
}) =>
	memberView(client)
		.where({ workspaceId: principal.workspaceId })
		.where((membership) =>
			membership.user.some((user) =>
				and(
					email === undefined ? all() : user.email.ilike(`%${email}%`),
					search === undefined
						? all()
						: or(user.email.ilike(`%${search}%`), user.username.ilike(`%${search}%`)),
				),
			),
		);
