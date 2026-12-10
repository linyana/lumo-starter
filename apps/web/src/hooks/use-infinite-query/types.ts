import type { Paginated } from '@lumo/shared';
import type { FormInstance, FormValues } from '@/components/ui/form/form/types';
import type { FilterKey, ListFilter, ListFilters, ListQuery, ListWait } from '../use-query/types';

export type UseInfiniteQueryOptions<TItem, TQuery extends ListQuery> = {
	fetcher: (query: TQuery) => Promise<Paginated<TItem>>;
	pageSize?: number;
	sync?: boolean;
};

export type UseInfiniteQueryResult<TItem, TQuery extends ListQuery> = {
	items: TItem[];
	total: number;
	page: number;
	pageCount: number;
	pageSize: number;
	filters: ListFilters<TQuery>;
	opened: ListFilters<TQuery>;
	narrowed: boolean;
	wait: ListWait;
	loadingMore: boolean;
	hasMore: boolean;
	error?: string;
	reload: () => void;
	loadMore: () => void;
	replaceItem: (args: { match: (item: TItem) => boolean; item: TItem }) => void;
	setPageSize: (pageSize: number) => void;
	clearFilters: () => void;
	clearFilter: (name: FilterKey<TQuery>) => void;
	filterOf: (args: { name: FilterKey<TQuery>; placeholder?: string }) => ListFilter;
	form: FormInstance;
	write: (values: FormValues) => void;
};
