import type { ListProvidersQuery, Provider } from '@lumo/shared';
import { Badge, Field, Form, Input, Table, type TableColumn } from '@/components';
import type { SortKeyOf, UseQueryResult } from '@/hooks';
import { formatDateTime } from '@/lib';
import { ProtocolBadge } from '../common/protocol';

type ProviderSortKey = SortKeyOf<ListProvidersQuery>;

type IPropsType = {
	list: UseQueryResult<Provider, ListProvidersQuery>;
};

const Empty = () => <span className="text-muted-foreground">—</span>;

export const ProviderList = ({ list }: IPropsType) => {
	const columns: TableColumn<Provider, ProviderSortKey>[] = [
		{
			key: 'name',
			header: 'Name',
			sortKey: 'name',
			cell: (row) => (
				<div className="flex min-w-0 flex-col">
					<span className="truncate font-medium">{row.name}</span>
					<span className="truncate font-mono text-xs text-muted-foreground">{row.slug}</span>
				</div>
			),
		},
		{
			key: 'vendor',
			header: 'Vendor',
			filter: list.filterOf({ name: 'vendor', placeholder: 'Filter vendor' }),
			cell: (row) =>
				row.vendor === null ? (
					<Empty />
				) : (
					<span className="text-muted-foreground">{row.vendor}</span>
				),
		},
		{
			key: 'protocol',
			header: 'Protocol',
			cell: (row) => <ProtocolBadge protocol={row.protocol} />,
		},
		{
			key: 'baseUrl',
			header: 'Base URL',
			cell: (row) =>
				row.baseUrl === null ? (
					<Empty />
				) : (
					<span className="font-mono text-xs text-muted-foreground">{row.baseUrl}</span>
				),
		},
		{
			key: 'apiKeyHint',
			header: 'API key',
			cell: (row) =>
				row.apiKeyHint === null ? (
					<Empty />
				) : (
					<span className="font-mono text-xs">{row.apiKeyHint}</span>
				),
		},
		{
			key: 'enabled',
			header: 'Status',
			cell: (row) => (
				<Badge variant="soft" color={row.enabled ? 'success' : 'neutral'}>
					{row.enabled ? 'Enabled' : 'Disabled'}
				</Badge>
			),
		},
		{
			key: 'createdAt',
			header: 'Created',
			sortKey: 'createdAt',
			cell: (row) => <span className="text-muted-foreground">{formatDateTime(row.createdAt)}</span>,
		},
	];

	return (
		<Form form={list.form} initial={list.opened} onChange={list.write} settle={300}>
			<Field name="search">
				<Input placeholder="Search name or slug" aria-label="Search providers" clearable />
			</Field>
			<Table
				columns={columns}
				list={list}
				pagination={{ items: 'provider' }}
				rowLabel={(item) => item.name}
			/>
		</Form>
	);
};
