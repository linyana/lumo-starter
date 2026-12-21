import { isOnlineAt, type ListMembersQuery, type Member, type RoleRef } from '@lumo/shared';
import { Clock, History, Pencil, Trash2 } from 'lucide-react';
import { useState, type ReactElement } from 'react';
import { Badge, Button, Field, Form, Input, Table, Tooltip, type TableColumn } from '@/components';
import type { SortKeyOf, UseQueryResult } from '@/hooks';
import type { Color } from '@/lib/control';
import { formatDateTime, formatRelativeTime } from '@/lib';
import { Can } from '@/providers/auth';
import { DeleteMembers } from '../delete';
import { EditMember } from '../edit';
import { MemberSessions } from '../sessions';

type MemberSortKey = SortKeyOf<ListMembersQuery>;

type Panel =
	| { kind: 'edit'; member: Member }
	| { kind: 'sessions'; member: Member }
	| { kind: 'delete'; members: readonly Member[] };

type OverlayArgs = {
	panel: Panel;
	roles: readonly RoleRef[];
	closePanel: () => void;
	reload: () => void;
};

type IPropsType = {
	list: UseQueryResult<Member, ListMembersQuery>;
	roles: readonly RoleRef[];
	rolesLoading: boolean;
};

const renderOverlay = ({ panel, roles, closePanel, reload }: OverlayArgs): ReactElement => {
	switch (panel.kind) {
		case 'edit':
			return (
				<EditMember member={panel.member} roles={roles} closePanel={closePanel} reload={reload} />
			);
		case 'sessions':
			return <MemberSessions member={panel.member} closePanel={closePanel} reload={reload} />;
		case 'delete':
			return <DeleteMembers members={panel.members} closePanel={closePanel} reload={reload} />;
	}
};

const ROLE_COLOR: Record<string, Color> = {
	OWNER: 'primary',
	MEMBER: 'neutral',
};

const colorOf = (role: RoleRef): Color => ROLE_COLOR[role.key] ?? 'neutral';

/** Past half a day, an offline row shows its exact timestamp instead of a vague relative label. */
const HALF_DAY_MS = 12 * 60 * 60_000;

const MemberPresence = ({ lastActiveAt }: { lastActiveAt: string | null }) => {
	const now = Date.now();

	if (lastActiveAt === null) {
		return (
			<Tooltip content="This person has not signed in yet, so there is no activity to show.">
				<span className="inline-flex cursor-default items-center gap-1.5 text-xs font-medium text-yellow-600 dark:text-yellow-400">
					<Clock aria-hidden className="size-3.5" strokeWidth={2.25} />
					Hasn't signed in
				</span>
			</Tooltip>
		);
	}

	if (isOnlineAt({ lastActiveAt, now })) {
		return (
			<Tooltip content={formatDateTime(lastActiveAt)}>
				<span className="inline-flex cursor-default items-center gap-1.5 text-xs font-medium text-success">
					<span aria-hidden className="size-2 motion-safe:animate-pulse rounded-full bg-current" />
					Active now
				</span>
			</Tooltip>
		);
	}

	const stale = now - new Date(lastActiveAt).getTime() > HALF_DAY_MS;

	return (
		<Tooltip content={formatDateTime(lastActiveAt)}>
			<span className="inline-flex cursor-default items-center gap-1.5 text-xs text-muted-foreground">
				<span aria-hidden className="size-2 rounded-full border-2 border-current" />
				{stale
					? formatDateTime(lastActiveAt)
					: `Last seen ${formatRelativeTime({ value: lastActiveAt, now })}`}
			</span>
		</Tooltip>
	);
};

export const MemberList = ({ list, roles, rolesLoading }: IPropsType) => {
	const [panel, setPanel] = useState<Panel | null>(null);
	const closePanel = () => setPanel(null);

	const columns: TableColumn<Member, MemberSortKey>[] = [
		{
			key: 'username',
			header: 'Username',
			sortKey: 'username',
			cell: (row) => <span className="font-medium">{row.username}</span>,
		},
		{
			key: 'email',
			header: 'Email',
			sortKey: 'email',
			filter: list.filterOf({ name: 'email', placeholder: 'Filter email' }),
			cell: (row) => <span className="text-muted-foreground">{row.email}</span>,
		},
		{
			key: 'presence',
			header: 'Status',
			cell: (row) => <MemberPresence lastActiveAt={row.lastActiveAt} />,
		},
		{
			key: 'roles',
			header: 'Roles',
			cell: (row) => (
				<div className="flex flex-wrap gap-1">
					{row.roles.map((role) => (
						<Badge key={role.key} variant="solid" color={colorOf(role)}>
							{role.name}
						</Badge>
					))}
				</div>
			),
		},
	];

	return (
		<>
			<Form form={list.form} initial={list.opened} onChange={list.write} settle={300}>
				<Field name="search">
					<Input placeholder="Search username or email" clearable />
				</Field>
				<Table
					columns={columns}
					list={list}
					pagination={{ items: 'member' }}
					rowLabel={(item) => item.username}
					renderSelectionActions={({ rows }) => (
						<Can access={{ permission: 'member:delete' }}>
							<Button
								color="destructive"
								size="md"
								icon={<Trash2 />}
								onClick={() => setPanel({ kind: 'delete', members: rows })}
							/>
						</Can>
					)}
					rowActions={(item) => [
						{
							label: 'Edit',
							icon: <Pencil />,
							access: { permission: 'member:update' },
							disabled: rolesLoading,
							onClick: () => setPanel({ kind: 'edit', member: item }),
						},
						{
							label: 'Login records',
							icon: <History />,
							access: { permission: 'session:read' },
							onClick: () => setPanel({ kind: 'sessions', member: item }),
						},
						{
							label: 'Delete',
							icon: <Trash2 />,
							destructive: true,
							separatorBefore: true,
							access: { permission: 'member:delete' },
							onClick: () => setPanel({ kind: 'delete', members: [item] }),
						},
					]}
				/>
			</Form>

			{panel !== null && renderOverlay({ panel, roles, closePanel, reload: list.reload })}
		</>
	);
};
