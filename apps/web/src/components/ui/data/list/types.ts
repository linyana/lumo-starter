import type { ReactNode, Ref, UIEventHandler } from 'react';
import type { SlotClassNames } from '@/components/types';
import type { PaginationProps } from '@/components/ui/data/pagination';

export type ListWait = 'opening' | 'refreshing' | null;

export type ListSize = 'sm' | 'md';

export type ListVariant = 'plain' | 'outlined';

/** `row` draws the list's own row surface; `plain` hands the whole item, spacing included, to the page. */
export type ListItemStyle = 'row' | 'plain';

export type ListItemArgs<Row> = {
	item: Row;
	index: number;
	selected: boolean;
};

export type ListSlots = 'root' | 'viewport' | 'content' | 'row' | 'empty' | 'footer' | 'skeleton';

export type ListState<Row> = {
	items: Row[];
	wait: ListWait;
	page: number;
	pageCount?: number;
	pageSize?: number;
	total?: number;
	setPage?: (page: number) => void;
	setPageSize?: (pageSize: number) => void;
	error?: string;
	reload: () => void;
	narrowed?: boolean;
	clearFilters?: () => void;
};

export type ListInfinite = {
	hasMore: boolean;
	loading: boolean;
	onLoadMore: () => void;
	/** Distance from the bottom, in pixels, that asks for the next page. */
	threshold?: number;
	/** Shown once `hasMore` turns false. */
	end?: ReactNode;
};

export type ListScroll = {
	index?: number;
	key?: string;
	top?: number;
	align?: 'start' | 'center' | 'end' | 'auto';
};

export type ListRef = {
	scrollTo: (config?: ListScroll) => void;
	scrollToTop: () => void;
};

export type ListProps<Row> = {
	items?: readonly Row[];
	list?: ListState<Row>;
	rowKey?: (row: Row) => string;
	itemRender: (args: ListItemArgs<Row>) => ReactNode;
	itemStyle?: ListItemStyle;
	/** Space between items in pixels; the row style puts it to work as a divider. */
	gap?: number;
	/** Row height estimate in pixels; mounted rows are measured as they render. */
	rowHeight?: number;
	overscan?: number;
	virtual?: boolean;
	height?: number | string;
	size?: ListSize;
	variant?: ListVariant;
	hoverable?: boolean;
	selectedKey?: string;
	onSelect?: (row: Row) => void;
	rowLabel?: (row: Row) => string;
	wait?: ListWait;
	skeletonRows?: number;
	error?: ReactNode;
	onRetry?: () => void;
	empty?: ReactNode;
	narrowed?: boolean;
	onClearFilters?: () => void;
	pagination?: Partial<PaginationProps>;
	infinite?: ListInfinite;
	onScroll?: UIEventHandler<HTMLDivElement>;
	className?: string;
	classNames?: SlotClassNames<ListSlots>;
	ref?: Ref<ListRef>;
};
