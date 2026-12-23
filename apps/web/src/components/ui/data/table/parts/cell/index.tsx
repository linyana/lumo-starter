import type { ComponentProps } from 'react';
import type { VariantProps } from 'tailwind-variants';
import { cn } from '@/lib/utils';
import {
	ellipsisCell,
	fixedClass,
	responsiveClass,
	rowCellEnds,
	rowCellWash,
	tableCellVariants,
	textOf,
	type TableBreakpoint,
	type TableFixed,
} from './style';
import type { TableSort } from '../root/model';

export type TableCellProps = Omit<ComponentProps<'td'>, 'align'> &
	VariantProps<typeof tableCellVariants> & {
		ellipsis?: boolean | { showTitle?: boolean };
		sort?: TableSort;
		fixed?: TableFixed;
		responsive?: TableBreakpoint[];
	};

export function TableCell({
	align = 'start',
	ellipsis = false,
	sort,
	fixed,
	responsive,
	title,
	className,
	children,
	...props
}: TableCellProps) {
	const showTitle = typeof ellipsis === 'object' ? ellipsis.showTitle !== false : true;

	return (
		<td
			data-slot="table-cell"
			data-align={align}
			data-sort={sort}
			data-fixed={fixed}
			data-ellipsis={ellipsis ? '' : undefined}
			title={title ?? (ellipsis && showTitle ? textOf(children) : undefined)}
			className={cn(
				tableCellVariants({ align }),
				ellipsis && ellipsisCell,
				fixed === undefined && rowCellWash,
				rowCellEnds,
				fixed !== undefined && 'z-1',
				fixedClass(fixed),
				responsiveClass(responsive),
				className,
			)}
			{...props}
		>
			{children}
		</td>
	);
}
