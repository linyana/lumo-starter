import { useMemo, useRef, type ComponentProps } from 'react';
import type { VariantProps } from 'tailwind-variants';
import { Spinner } from '@/components/ui/feedback/spinner';
import { cn } from '@/lib/utils';
import { defaultLocale, TableContext, useTableLayout } from '../context';
import { defaultSortDirections, syncScroll, tableVariants, type TableSort } from './model';

export type { TableSort } from './model';

export type TableLocale = {
	sortAscending?: string;
	sortDescending?: string;
	cancelSort?: string;
	filter?: string;
	selectAll?: string;
	selectNone?: string;
	selectInvert?: string;
	selectOptions?: string;
	expand?: string;
	collapse?: string;
	loading?: string;
};

export type TableScroll = {
	x?: number | string;
	y?: number | string;
};

export type TableRootProps = Omit<ComponentProps<'table'>, 'className'> &
	VariantProps<typeof tableVariants> & {
		className?: string;
		scroll?: TableScroll;
		hoverable?: boolean;
		sortDirections?: TableSort[];
		locale?: TableLocale;
		layout?: 'auto' | 'fixed';
		waiting?: boolean;
	};

export function TableRoot({
	size = 'md',
	variant = 'borderless',
	hoverable = true,
	layout = 'auto',
	sortDirections = defaultSortDirections,
	locale,
	scroll,
	waiting = false,
	className,
	style,
	children,
	...props
}: TableRootProps) {
	const root = useRef<HTMLDivElement>(null);
	useTableLayout(root);

	const value = useMemo(
		() => ({ sortDirections, locale: { ...defaultLocale, ...locale } }),
		[sortDirections, locale],
	);

	return (
		<TableContext value={value}>
			<div
				ref={root}
				data-slot="table-root"
				data-size={size}
				data-variant={variant}
				className="relative min-w-0 w-full"
			>
				<div
					data-slot="table-container"
					data-size={size}
					data-variant={variant}
					data-hoverable={hoverable}
					style={scroll?.y === undefined ? undefined : { maxHeight: scroll.y }}
					onScroll={(event) => syncScroll(event.currentTarget)}
					className={cn(
						tableVariants({ size, variant }),
						scroll?.y !== undefined && 'overflow-y-auto',
						layout === 'fixed' && '[&>table]:table-fixed',
						className,
					)}
				>
					<table
						data-slot="table"
						style={{ minWidth: scroll?.x, ...style }}
						className="w-full border-separate border-spacing-x-0 border-spacing-y-px caption-bottom"
						{...props}
					>
						{children}
					</table>
				</div>
				{waiting && (
					<div
						data-slot="table-wait"
						className={cn(
							'absolute inset-x-0 bottom-0 top-(--table-head-height,0px) z-20',
							'grid place-items-center bg-background/30 text-muted-foreground',
							variant !== 'borderless' && 'rounded-b-lg',
						)}
					>
						<Spinner label={value.locale.loading} caption={value.locale.loading} />
					</div>
				)}
			</div>
		</TableContext>
	);
}
