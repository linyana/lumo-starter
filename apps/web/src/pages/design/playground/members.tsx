import { History, Pencil, Search } from 'lucide-react';
import { useId, useState } from 'react';
import {
	Avatar,
	Badge,
	Button,
	Dialog,
	Input,
	Select,
	Table,
	type TableColumn,
	type TableSort,
} from '@/components';
import type { Color } from '@/lib/control';

const roles = ['Owner', 'Admin', 'Member'] as const;
const statuses = ['Active', 'Invited', 'Suspended'] as const;
type Role = (typeof roles)[number];
type Status = (typeof statuses)[number];
type Access = { role: Role; status: Status };
type Member = Access & { id: string; name: string; email: string };
type Activity = { id: number; name: string; changes: string[] };

const roleOptions = roles.map((value) => ({ value, label: value }));
const statusOptions = statuses.map((value) => ({ value, label: value }));
const statusColors = { Active: 'success', Invited: 'info', Suspended: 'warning' } satisfies Record<
	Status,
	Color
>;

const initialMembers: Member[] = [
	{ id: 'ada', name: 'Ada Chen', email: 'ada@studio.example', role: 'Admin', status: 'Active' },
	{ id: 'alex', name: 'Alex Kim', email: 'alex@studio.example', role: 'Owner', status: 'Active' },
	{
		id: 'mori',
		name: 'Mori Tanaka',
		email: 'mori@studio.example',
		role: 'Member',
		status: 'Invited',
	},
	{
		id: 'sam',
		name: 'Sam Fischer',
		email: 'sam@studio.example',
		role: 'Member',
		status: 'Suspended',
	},
	{ id: 'wei', name: 'Wei Zhang', email: 'wei@studio.example', role: 'Member', status: 'Active' },
];

function Identity({ member }: { member: Member }) {
	return (
		<div className="flex min-w-0 items-center gap-3">
			<Avatar alt={member.name} size="sm" />
			<div className="min-w-0">
				<p className="text-sm font-medium">{member.name}</p>
				<p className="text-xs wrap-anywhere text-muted-foreground">{member.email}</p>
			</div>
		</div>
	);
}

export function Members() {
	const [members, setMembers] = useState(initialMembers);
	const [query, setQuery] = useState('');
	const [role, setRole] = useState<Role | null>(null);
	const [status, setStatus] = useState<Status | null>(null);
	const [sort, setSort] = useState<TableSort<'name'>>();
	const [selected, setSelected] = useState<Member | null>(null);
	const [access, setAccess] = useState<Access | null>(null);
	const [editing, setEditing] = useState(false);
	const [activity, setActivity] = useState<Activity[]>([]);
	const [message, setMessage] = useState('');
	const activityId = useId();

	const dirty =
		selected !== null &&
		access !== null &&
		(access.role !== selected.role || access.status !== selected.status);
	const needle = query.trim().toLowerCase();
	const rows = members.filter(
		(member) =>
			(role === null || member.role === role) &&
			(status === null || member.status === status) &&
			`${member.name} ${member.email}`.toLowerCase().includes(needle),
	);
	if (sort !== undefined) {
		const direction = sort.order === 'asc' ? 1 : -1;
		rows.sort((a, b) => direction * a.name.localeCompare(b.name));
	}

	const resetFilters = () => {
		setQuery('');
		setRole(null);
		setStatus(null);
	};

	const edit = (member: Member) => {
		setSelected(member);
		setAccess({ role: member.role, status: member.status });
		setEditing(true);
	};

	const save = () => {
		if (selected === null || access === null || !dirty) return;
		const changes: string[] = [];
		if (selected.role !== access.role) changes.push(`Role: ${selected.role} to ${access.role}`);
		if (selected.status !== access.status)
			changes.push(`Status: ${selected.status} to ${access.status}`);

		setMembers((current) =>
			current.map((member) =>
				member.id === selected.id
					? { ...member, role: access.role, status: access.status }
					: member,
			),
		);
		setActivity((current) => [
			{ id: current.length + 1, name: selected.name, changes },
			...current,
		]);
		setEditing(false);
		setMessage(`Changes saved for ${selected.name}.`);
	};

	const columns: TableColumn<Member, 'name'>[] = [
		{
			key: 'member',
			header: 'Member',
			sortKey: 'name',
			cell: (member) => <span className="font-medium">{member.name}</span>,
		},
		{
			key: 'email',
			header: 'Email',
			cell: (member) => <span className="text-muted-foreground">{member.email}</span>,
		},
		{
			key: 'role',
			header: 'Role',
			cell: (member) => (
				<Badge variant="solid" color={member.role === 'Owner' ? 'primary' : 'neutral'}>
					{member.role}
				</Badge>
			),
		},
		{
			key: 'status',
			header: 'Status',
			cell: (member) => (
				<Badge variant="soft" color={statusColors[member.status]}>
					{member.status}
				</Badge>
			),
		},
	];

	return (
		<div className="space-y-6">
			<section aria-label="Member directory" className="min-w-0 space-y-3">
				<div className="flex flex-wrap items-center gap-2">
					<div className="relative w-full min-w-0 sm:w-56">
						<Input
							size="sm"
							aria-label="Search members"
							classNames={{ input: 'ps-8' }}
							placeholder="Search by name or email"
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							clearable
						/>
						<Search
							aria-hidden="true"
							className="pointer-events-none absolute inset-y-0 inset-s-2.5 my-auto size-3.5 text-muted-foreground"
						/>
					</div>
					<Select<Role>
						size="sm"
						searchable={false}
						options={roleOptions}
						placeholder="All roles"
						ariaLabel="Filter by role"
						value={role}
						onChange={setRole}
					/>
					<Select<Status>
						size="sm"
						searchable={false}
						options={statusOptions}
						placeholder="All statuses"
						ariaLabel="Filter by status"
						value={status}
						onChange={setStatus}
					/>
					{(query !== '' || role !== null || status !== null) && (
						<Button variant="ghost" size="sm" onClick={resetFilters}>
							Clear filters
						</Button>
					)}
				</div>
				<Table<Member, 'name'>
					columns={columns}
					rows={rows}
					sort={sort}
					onSortChange={setSort}
					rowActionsLabel={(member) => `Actions for ${member.name}`}
					rowActions={(member) => [
						{
							label: 'Edit',
							icon: <Pencil />,
							onClick: () => edit(member),
						},
					]}
					empty="No members match these filters."
				/>
				<p role="status" className="text-xs text-muted-foreground tabular-nums">
					{rows.length} of {members.length} members{message && ` · ${message}`}
				</p>
			</section>

			{selected !== null && access !== null && (
				<Dialog
					open={editing}
					onOpenChange={setEditing}
					onClosed={() => {
						setSelected(null);
						setAccess(null);
					}}
					title={`Edit ${selected.name}`}
					description="Changes only affect this demo."
					footer={
						<>
							<Button variant="outline" onClick={() => setEditing(false)}>
								Cancel
							</Button>
							<Button onClick={save} disabled={!dirty}>
								Save changes
							</Button>
						</>
					}
				>
					<div className="space-y-4">
						<div className="border-b pb-4">
							<Identity member={selected} />
						</div>
						<div className="space-y-1.5">
							<p className="text-sm font-medium">Role</p>
							<Select<Role>
								options={roleOptions}
								searchable={false}
								ariaLabel="Member role"
								value={access.role}
								onChange={(role) => role !== null && setAccess({ ...access, role })}
							/>
						</div>
						<div className="space-y-1.5">
							<p className="text-sm font-medium">Status</p>
							<Select<Status>
								options={statusOptions}
								searchable={false}
								ariaLabel="Member status"
								value={access.status}
								onChange={(status) => status !== null && setAccess({ ...access, status })}
							/>
						</div>
					</div>
				</Dialog>
			)}

			<section className="min-w-0 space-y-3 border-t pt-4" aria-labelledby={activityId}>
				<h2 id={activityId} className="flex items-center gap-2 text-sm font-semibold">
					<History aria-hidden="true" className="size-4 text-muted-foreground" />
					Recent activity
				</h2>
				{activity.length === 0 ? (
					<p className="text-sm text-muted-foreground">Save a change to see it here.</p>
				) : (
					<ol className="divide-y divide-border-soft">
						{activity.map(({ id, name, changes }) => (
							<li key={id} className="space-y-1 py-2 first:pt-0">
								<p className="text-sm font-medium">{name}</p>
								<p className="text-xs text-muted-foreground">{changes.join('; ')}</p>
							</li>
						))}
					</ol>
				)}
			</section>
		</div>
	);
}
