import type { ListMembersQuery, Member, RoleRef } from '@lumo/shared';
import { Pencil, Trash2 } from 'lucide-react';
import { useState, type ReactElement } from 'react';
import { Badge, Button, Card, Field, Form, Input, Table, type TableColumn } from '@/components';
import type { SortKeyOf, UseQueryResult } from '@/hooks';
import type { Color } from '@/lib/control';
import { Can } from '@/providers/auth';
import { DeleteMembers } from '../delete';
import { EditMember } from '../edit';

type MemberSortKey = SortKeyOf<ListMembersQuery>;

type Panel = { kind: 'edit'; member: Member } | { kind: 'delete'; members: readonly Member[] };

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
		case 'delete':
			return <DeleteMembers members={panel.members} closePanel={closePanel} reload={reload} />;
	}
};

const ROLE_COLOR: Record<string, Color> = {
	OWNER: 'primary',
	MEMBER: 'neutral',
};

const colorOf = (role: RoleRef): Color => ROLE_COLOR[role.key] ?? 'neutral';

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
		<Card>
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
								size="icon-md"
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
		</Card>
	);
};
