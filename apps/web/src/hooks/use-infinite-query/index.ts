import { PAGE_SIZE_DEFAULT } from '@lumo/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import type { FormValues } from '@/components/ui/form/form';
import { useForm } from '@/components/ui/form/form/instance/hooks';
import { sameValues, toApiError } from '@/lib';
import { textFilter } from '../use-query/filter';
import { emptyState, paramsFromState, stateFromParams } from '../use-query/params';
import type {
	FilterKey,
	ListFilter,
	ListFilters,
	ListQuery,
	ListState,
	ListWait,
} from '../use-query/types';
import type { UseInfiniteQueryOptions, UseInfiniteQueryResult } from './types';

export type { UseInfiniteQueryOptions, UseInfiniteQueryResult } from './types';

const isSet = (value: unknown): boolean =>
	Array.isArray(value) ? value.length > 0 : value !== undefined && value !== null && value !== '';

/**
 * The page API is the same as `useQuery`, but pages stack: `loadMore` appends the next one and a
 * filter change throws the stack away. Only what was read so far is ever held.
 */
export const useInfiniteQuery = <TItem, TQuery extends ListQuery>({
	fetcher,
	pageSize: initialPageSize = PAGE_SIZE_DEFAULT,
	sync = true,
}: UseInfiniteQueryOptions<TItem, TQuery>): UseInfiniteQueryResult<TItem, TQuery> => {
	const [searchParams, setSearchParams] = useSearchParams();
	const form = useForm();

	const [opened] = useState<ListState<TQuery>>(() =>
		sync
			? stateFromParams<TQuery>({ params: searchParams, pageSize: initialPageSize })
			: emptyState<TQuery>({ pageSize: initialPageSize }),
	);

	const [pageSize, setPageSizeState] = useState(opened.pageSize);
	const [filters, setFilters] = useState<ListFilters<TQuery>>(opened.filters);

	const [items, setItems] = useState<TItem[]>([]);
	const [page, setPage] = useState(0);
	const [pageCount, setPageCount] = useState(1);
	const [total, setTotal] = useState(0);
	const [wait, setWait] = useState<ListWait>('opening');
	const [loadingMore, setLoadingMore] = useState(false);
	const [error, setError] = useState<string | undefined>(undefined);

	const read = useRef({ pages: 0, pageCount: 1, loaded: false });
	const appending = useRef(false);
	const resetting = useRef(false);
	const generation = useRef(0);

	const latest = useRef(fetcher);
	useEffect(() => {
		latest.current = fetcher;
	});

	const load = useCallback(
		async ({ reset }: { reset: boolean }): Promise<void> => {
			if (!reset && (appending.current || resetting.current)) return;

			const id = reset ? generation.current + 1 : generation.current;
			if (reset) generation.current = id;

			const next = reset ? 1 : read.current.pages + 1;

			if (reset) {
				resetting.current = true;
				setWait(read.current.loaded ? 'refreshing' : 'opening');
			} else {
				appending.current = true;
				setLoadingMore(true);
			}

			try {
				const result = await latest.current({ ...filters, page: next, pageSize } as TQuery);
				if (id !== generation.current) return;

				read.current = { pages: result.page, pageCount: result.pageCount, loaded: true };
				setItems((current) => (reset ? result.items : [...current, ...result.items]));
				setPage(result.page);
				setPageCount(result.pageCount);
				setTotal(result.total);
				setError(undefined);
			} catch (cause) {
				if (id !== generation.current) return;
				setError(toApiError(cause).message);
			} finally {
				if (id === generation.current) {
					setWait(null);
					if (reset) resetting.current = false;
				}
				if (!reset) {
					appending.current = false;
					setLoadingMore(false);
				}
			}
		},
		[filters, pageSize],
	);

	useEffect(() => {
		void load({ reset: true });
	}, [load]);

	const reload = useCallback(() => {
		void load({ reset: true });
	}, [load]);

	const loadMore = useCallback(() => {
		const { loaded, pages, pageCount } = read.current;
		if (!loaded || pages >= pageCount) return;
		void load({ reset: false });
	}, [load]);

	const replaceItem = useCallback(
		({ match, item }: { match: (item: TItem) => boolean; item: TItem }): void => {
			setItems((current) => current.map((one) => (match(one) ? item : one)));
		},
		[],
	);

	const write = useCallback(
		(values: FormValues): void => {
			if (sameValues({ left: filters as FormValues, right: values })) return;
			setFilters(values as ListFilters<TQuery>);
		},
		[filters],
	);

	const clearFilters = useCallback(() => {
		form.seed({});
		form.reset();
		write({});
	}, [form, write]);

	const clearFilter = useCallback(
		(name: FilterKey<TQuery>) => {
			form.clear(name);
			setFilters((was) => {
				const next = { ...was };
				delete next[name];
				return next;
			});
		},
		[form],
	);

	const filterOf = useCallback(
		({ name, placeholder }: { name: FilterKey<TQuery>; placeholder?: string }): ListFilter =>
			textFilter({
				name,
				placeholder,
				active: isSet(filters[name]),
				clear: () => clearFilter(name),
			}),
		[filters, clearFilter],
	);

	useEffect(() => {
		if (!sync) return;

		const next = paramsFromState<TQuery>({
			state: { page: 1, pageSize, filters },
			pageSize: initialPageSize,
		});
		if (next.toString() === searchParams.toString()) return;

		setSearchParams(next, { replace: true });
	}, [sync, pageSize, filters, searchParams, setSearchParams, initialPageSize]);

	return {
		items,
		total,
		page,
		pageCount,
		pageSize,
		filters,
		opened: opened.filters,
		narrowed: Object.values(filters).some(isSet),
		wait,
		loadingMore,
		hasMore: page > 0 && page < pageCount,
		error,
		reload,
		loadMore,
		replaceItem,
		setPageSize: setPageSizeState,
		clearFilters,
		clearFilter,
		filterOf,
		form,
		write,
	};
};
