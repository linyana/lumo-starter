import { useState } from 'react';
import { Table } from '@/components';
import type { TableColumn } from '@/components/ui/data/table';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf } from './util';

type Member = { id: string; name: string; email: string; role: string };

const members: Member[] = [
	{ id: '1', name: 'Rik Li', email: 'rik@lumo.dev', role: 'Owner' },
	{ id: '2', name: 'Ada Chen', email: 'ada@lumo.dev', role: 'Admin' },
	{ id: '3', name: 'Mori Tanaka', email: 'mori@lumo.dev', role: 'Member' },
];

const columns: TableColumn<Member, 'name'>[] = [
	{
		key: 'name',
		header: 'Name',
		sortKey: 'name',
		cell: (row) => <span className="font-medium">{row.name}</span>,
	},
	{
		key: 'email',
		header: 'Email',
		cell: (row) => <span className="text-muted-foreground">{row.email}</span>,
	},
	{
		key: 'role',
		header: 'Role',
		align: 'end',
		cell: (row) => <span className="text-muted-foreground">{row.role}</span>,
	},
];

const numbered: TableColumn<Member, 'name'>[] = [
	...columns,
	{
		key: 'id',
		header: 'ID',
		align: 'end',
		width: '4rem',
		cell: (row) => <code className="text-xs">{row.id}</code>,
	},
];

const Specimen = ({ props }: { props: DemoProps }) => {
	const [sort, setSort] = useState<{ key: 'name'; order: 'asc' | 'desc' }>();
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);
	const rows = [...members].sort((a, b) =>
		sort === undefined
			? 0
			: sort.order === 'asc'
				? a.name.localeCompare(b.name)
				: b.name.localeCompare(a.name),
	);

	return (
		<Table
			columns={on('numbered') ? numbered : columns}
			rows={rows}
			sort={sort}
			onSortChange={setSort}
			variant={on('outlined') ? 'outlined' : 'borderless'}
			size={on('dense') ? 'sm' : 'md'}
			hoverable={!on('noHover')}
			wait={on('opening') ? 'opening' : on('refreshing') ? 'refreshing' : null}
			empty="No members"
		/>
	);
};

const Stage = ({ props }: { props: DemoProps }) => (
	<div className="w-full max-w-xl">
		<Specimen props={props} />
	</div>
);

const demo: Demo = {
	overview: 'xtall',
	controls: {
		dense: { label: 'dense', hint: 'a shorter row, for a long list under a narrow header' },
		outlined: { label: 'outlined', hint: 'a card of its own, for a table that is the view' },
		noHover: { label: 'no hover', hint: 'where a row is not a target' },
		numbered: { label: 'an aligned column', hint: 'a column told where to sit and how wide' },
		opening: { label: 'opening', hint: 'skeleton rows in the shape of the table' },
		refreshing: { label: 'refreshing', hint: 'the old rows dim; nothing jumps' },
	},
	hidden: [],
	props: {},
	Stage,
	usage: (props) => {
		const wait = onOf({ props, key: 'opening' })
			? 'opening'
			: onOf({ props, key: 'refreshing' })
				? 'refreshing'
				: undefined;

		return lines(
			'const columns = [',
			`  { key: 'name', header: 'Name', sortKey: 'name', cell: (row) => row.name },`,
			`  { key: 'email', header: 'Email', cell: (row) => row.email },`,
			`  { key: 'role', header: 'Role', align: 'end', cell: (row) => row.role },`,
			'];',
			onOf({ props, key: 'numbered' }) && '',
			onOf({ props, key: 'numbered' }) && 'const numbered = [',
			onOf({ props, key: 'numbered' }) && '  ...columns,',
			onOf({ props, key: 'numbered' }) &&
				`  { key: 'id', header: 'ID', align: 'end', width: '4rem', cell: (row) => row.id },`,
			onOf({ props, key: 'numbered' }) && '];',
			'',
			'const rows = [',
			`  { id: '1', name: 'Rik Li', email: 'rik@lumo.dev', role: 'Owner' },`,
			`  { id: '2', name: 'Ada Chen', email: 'ada@lumo.dev', role: 'Admin' },`,
			`  { id: '3', name: 'Mori Tanaka', email: 'mori@lumo.dev', role: 'Member' },`,
			'];',
			'',
			'const [sort, setSort] = useState();',
			'',
			'<Table',
			`  columns={${onOf({ props, key: 'numbered' }) ? 'numbered' : 'columns'}}`,
			'  rows={rows}',
			'  sort={sort}',
			'  onSortChange={setSort}',
			`  variant="${onOf({ props, key: 'outlined' }) ? 'outlined' : 'borderless'}"`,
			`  size="${onOf({ props, key: 'dense' }) ? 'sm' : 'md'}"`,
			onOf({ props, key: 'noHover' }) && '  hoverable={false}',
			wait !== undefined && `  wait="${wait}"`,
			'  empty="No members"',
			'/>',
		);
	},
};

export default demo;
