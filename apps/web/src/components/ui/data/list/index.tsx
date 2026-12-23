import { useVirtualizer } from '@tanstack/react-virtual';
import { RotateCcw } from 'lucide-react';
import {
	useEffect,
	useImperativeHandle,
	useRef,
	useState,
	type CSSProperties,
	type UIEvent,
} from 'react';
import { Pagination } from '@/components/ui/data/pagination';
import { pagerOf } from '@/components/ui/data/pagination/pager';
import { Skeleton } from '@/components/ui/feedback/skeleton';
import { Spinner } from '@/components/ui/feedback/spinner';
import { Button } from '@/components/ui/form/button';
import { cn } from '@/lib/utils';
import { ListItem, ListItemButton, ListRoot, ListRow, ListRowButton, ListViewport } from './parts';
import type { ListProps } from './types';

export type {
	ListInfinite,
	ListItemArgs,
	ListItemStyle,
	ListProps,
	ListRef,
	ListScroll,
	ListSize,
	ListSlots,
	ListState,
	ListVariant,
	ListWait,
} from './types';

const noRows: never[] = [];

const idOf = (row: unknown): string => String((row as { id: unknown }).id);

const heightOf = (height: number | string | undefined): CSSProperties | undefined =>
	height === undefined
		? undefined
		: { height: typeof height === 'number' ? `${height}px` : height };

export const List = <Row,>({
	items,
	list,
	rowKey = idOf,
	itemRender,
	itemStyle = 'row',
	gap = 0,
	rowHeight = 56,
	overscan = 6,
	virtual = true,
	height,
	size = 'md',
	variant = 'plain',
	hoverable = true,
	selectedKey,
	onSelect,
	rowLabel,
	wait: declared,
	skeletonRows,
	error,
	onRetry,
	empty,
	narrowed,
	onClearFilters,
	pagination,
	infinite,
	onScroll,
	className,
	classNames,
	ref,
}: ListProps<Row>) => {
	const viewport = useRef<HTMLDivElement>(null);
	const [measured, setMeasured] = useState(0);

	const rows = items ?? list?.items ?? noRows;
	const wait = declared ?? list?.wait ?? null;
	const failure = error ?? list?.error;
	const retry = onRetry ?? list?.reload;
	const narrowedState = narrowed ?? list?.narrowed ?? false;
	const clearFilters = onClearFilters ?? list?.clearFilters;

	const pager = { ...pagerOf(list), ...pagination };
	const skeletonCount = skeletonRows ?? list?.pageSize ?? 5;
	const pageable = pagination !== undefined || list?.setPage !== undefined;
	const paging =
		failure === undefined &&
		pageable &&
		(pager.total === undefined ? (pager.pageCount ?? 1) > 1 : pager.total > 0);

	const hasMore = infinite?.hasMore ?? false;
	const loadingMore = infinite?.loading ?? false;
	const threshold = infinite?.threshold ?? 240;

	useEffect(() => {
		const node = viewport.current;
		if (node === null) return;

		const observer = new ResizeObserver((entries) => {
			const entry = entries[0];
			if (entry !== undefined) setMeasured(Math.round(entry.contentRect.height));
		});
		observer.observe(node);
		return () => observer.disconnect();
	}, []);

	const virtualized = virtual && measured > 0 && failure === undefined && wait !== 'opening';

	const virtualizer = useVirtualizer({
		count: rows.length,
		getScrollElement: () => viewport.current,
		estimateSize: () => rowHeight,
		overscan,
		enabled: virtualized,
		getItemKey: (index) => rowKey(rows[index] as Row),
	});

	const asked = useRef(false);
	const flow = useRef(infinite);

	useEffect(() => {
		flow.current = infinite;
	});

	useEffect(() => {
		if (!loadingMore) asked.current = false;
	}, [loadingMore]);

	const askNear = (node: HTMLElement): void => {
		if (infinite === undefined || !hasMore || loadingMore || asked.current) return;
		if (wait === 'opening' || rows.length === 0) return;
		if (node.scrollHeight - node.scrollTop - node.clientHeight > threshold) return;

		asked.current = true;
		infinite.onLoadMore();
	};

	useEffect(() => {
		const node = viewport.current;
		const next = flow.current;
		if (node === null || next === undefined) return;
		if (!hasMore || loadingMore || asked.current) return;
		if (wait === 'opening' || rows.length === 0) return;
		if (node.scrollHeight - node.scrollTop - node.clientHeight > threshold) return;

		asked.current = true;
		next.onLoadMore();
	}, [hasMore, loadingMore, threshold, rows.length, wait]);

	useImperativeHandle(ref, () => ({
		scrollTo: (config = {}) => {
			const { index, key, top, align = 'auto' } = config;
			if (top !== undefined) viewport.current?.scrollTo({ top });

			const target =
				index ?? (key === undefined ? undefined : rows.findIndex((row) => rowKey(row) === key));
			if (target === undefined || target < 0) return;

			if (virtualized) {
				virtualizer.scrollToIndex(target, { align });
				return;
			}

			const id = key ?? rowKey(rows[target] as Row);
			viewport.current
				?.querySelector(`[data-key="${CSS.escape(id)}"]`)
				?.scrollIntoView({ block: 'nearest' });
		},
		scrollToTop: () => viewport.current?.scrollTo({ top: 0 }),
	}));

	const notice =
		failure !== undefined ? (
			<>
				<p role="alert" className="text-destructive">
					{failure}
				</p>
				{retry !== undefined && (
					<Button
						variant="outline"
						size="sm"
						icon={<RotateCcw />}
						loading={wait !== null}
						onClick={retry}
					>
						Try again
					</Button>
				)}
			</>
		) : empty !== undefined ? (
			empty
		) : (
			<>
				<p>No records</p>
				{narrowedState && clearFilters !== undefined && (
					<Button variant="ghost" size="sm" onClick={clearFilters}>
						Clear filters
					</Button>
				)}
			</>
		);

	const itemOf = (index: number) => {
		const item = rows[index] as Row;
		const key = rowKey(item);
		const selected = selectedKey !== undefined && selectedKey === key;
		const content = itemRender({ item, index, selected });
		const label = rowLabel?.(item);
		const take = () => (onSelect === undefined ? undefined : () => onSelect(item));

		if (itemStyle === 'plain') {
			const plain = { selected, className: classNames?.row, 'data-key': key };

			return onSelect === undefined ? (
				<ListItem {...plain}>{content}</ListItem>
			) : (
				<ListItemButton {...plain} aria-label={label} onClick={take()}>
					{content}
				</ListItemButton>
			);
		}

		const look = {
			selected,
			hoverable: hoverable && onSelect !== undefined,
			last: index === rows.length - 1,
			className: classNames?.row,
			'data-key': key,
		};

		return onSelect === undefined ? (
			<ListRow {...look}>{content}</ListRow>
		) : (
			<ListRowButton {...look} aria-label={label} onClick={take()}>
				{content}
			</ListRowButton>
		);
	};

	const gapOf = (index: number) =>
		gap === 0 || index === rows.length - 1 ? undefined : { paddingBottom: gap };

	const scroll = (event: UIEvent<HTMLDivElement>): void => {
		onScroll?.(event);
		askNear(event.currentTarget);
	};

	const end = infinite !== undefined && !hasMore && rows.length > 0 ? infinite.end : undefined;

	return (
		<ListRoot size={size} variant={variant} className={cn(className, classNames?.root)}>
			<ListViewport
				ref={viewport}
				style={heightOf(height)}
				onScroll={scroll}
				aria-busy={wait !== null || undefined}
				data-waiting={wait === 'refreshing' ? '' : undefined}
				className={classNames?.viewport}
			>
				{wait === 'opening' ? (
					<div className={classNames?.content}>
						{Array.from({ length: skeletonCount }, (_, index) => (
							<div
								key={index}
								className="space-y-2 border-b border-border/50 px-(--row-px) py-(--row-py) last:border-b-0"
							>
								<Skeleton className={cn('h-4 w-1/3', classNames?.skeleton)} />
								<Skeleton className={cn('h-3 w-2/3', classNames?.skeleton)} />
							</div>
						))}
					</div>
				) : failure !== undefined || rows.length === 0 ? (
					<div
						className={cn(
							'grid place-items-center gap-2 px-4 py-10 text-center text-sm text-muted-foreground',
							classNames?.empty,
						)}
					>
						{notice}
					</div>
				) : virtualized ? (
					<div
						className={cn('relative w-full', classNames?.content)}
						style={{ height: virtualizer.getTotalSize() }}
					>
						{virtualizer.getVirtualItems().map((item) => (
							<div
								key={item.key}
								data-index={item.index}
								ref={virtualizer.measureElement}
								className="absolute inset-x-0 top-0 w-full"
								style={{ transform: `translateY(${item.start}px)`, ...gapOf(item.index) }}
							>
								{itemOf(item.index)}
							</div>
						))}
					</div>
				) : (
					<div className={classNames?.content}>
						{rows.map((row, index) => (
							<div key={rowKey(row)} style={gapOf(index)}>
								{itemOf(index)}
							</div>
						))}
					</div>
				)}

				{(loadingMore || end !== undefined) && (
					<div
						className={cn(
							'flex items-center justify-center gap-2 px-(--row-px) py-3 text-sm text-muted-foreground',
							classNames?.footer,
						)}
					>
						{loadingMore ? (
							<>
								<Spinner size={0.9} label="Loading more" />
								Loading more…
							</>
						) : (
							end
						)}
					</div>
				)}
			</ListViewport>

			{paging && (
				<Pagination
					{...pager}
					page={pager.page ?? 1}
					size={pager.size ?? size}
					range={pager.range ?? true}
					className={cn('px-(--row-px) py-(--row-py)', pager.className, classNames?.footer)}
				/>
			)}
		</ListRoot>
	);
};
