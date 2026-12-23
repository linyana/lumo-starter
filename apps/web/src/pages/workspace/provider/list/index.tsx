import { Table, type TableColumn } from '@/components';
import { type SortKeyOf } from '@/hooks';
import type { ListProvidersQuery, Provider } from '@lumo/shared';
import type { ProviderListResult } from '../types';

type MemberSortKey = SortKeyOf<ListProvidersQuery>;

type IPropsType = {
  list: ProviderListResult;
};

export const ProviderList = ({
  list,
}: IPropsType) => {
	const columns: TableColumn<Provider, MemberSortKey>[] = [
		{
			key: 'id',
			header: 'ID',
			cell: (row) => <span className="font-medium">{row.id}</span>,
		},
	];

	return <Table columns={columns} list={list} />;
};
