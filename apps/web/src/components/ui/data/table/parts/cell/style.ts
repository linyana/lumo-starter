import type { ReactNode } from 'react';
import { tv } from 'tailwind-variants';
import { cn } from '@/lib/utils';

export type TableFixed = 'start' | 'end';

const breakpoints = ['sm', 'md', 'lg', 'xl', '2xl'] as const;

export type TableBreakpoint = (typeof breakpoints)[number];

const responsiveDisplay: Record<TableBreakpoint, string> = {
	sm: 'hidden sm:table-cell',
	md: 'hidden md:table-cell',
	lg: 'hidden lg:table-cell',
	xl: 'hidden xl:table-cell',
	'2xl': 'hidden 2xl:table-cell',
};

export function responsiveClass(responsive: TableBreakpoint[] | undefined) {
	if (responsive === undefined) return undefined;
	const first = breakpoints.find((one) => responsive.includes(one));
	return first === undefined ? 'hidden' : responsiveDisplay[first];
}

export const textOf = (node: ReactNode) =>
	typeof node === 'string' || typeof node === 'number' ? String(node) : undefined;

export const fixedRowStates = cn(
	'before:pointer-events-none before:absolute before:inset-0 before:-z-10',
	'before:rounded-[inherit]',
	'before:bg-row-hover before:opacity-0',
	'before:transition-[opacity,background-color] before:duration-(--duration-state)',
	'[[data-slot=table-container][data-hoverable=true]_tbody>tr:not([data-selected]):hover>&]:before:opacity-100',
	'[tr[data-menu-open]>&]:before:opacity-100',
	'[tr[data-selected]>&]:before:bg-row-selected [tr[data-selected]>&]:before:opacity-100',
	'[tr[data-selected]:hover>&]:before:bg-row-selected-hover',
);

export const rowCellWash = cn(
	'transition-colors duration-(--duration-state)',
	'[[data-slot=table-container][data-hoverable=true]>table>tbody>tr:not([data-selected]):hover>&]:bg-row-hover',
	'[tr[data-menu-open]>&]:bg-row-hover',
	'[tr[data-selected]>&]:bg-row-selected',
	'[[data-slot=table-container][data-hoverable=true]>table>tbody>tr[data-selected]:hover>&]:bg-row-selected-hover',
);

export const tableRowVariants = tv({
	base: ['data-disabled:pointer-events-none data-disabled:opacity-50'],
});

const fixedShadow = cn(
	'transition-shadow duration-(--duration-state)',
	'[[data-scrolled-start]_&[data-fixed-edge=start]]:shadow-[inset_-8px_0_8px_-8px_var(--color-border)]',
	'[[data-scrolled-end]_&[data-fixed-edge=end]]:shadow-[inset_8px_0_8px_-8px_var(--color-border)]',
);

export function fixedClass(fixed: TableFixed | undefined) {
	if (fixed === undefined) return undefined;
	return cn(
		'sticky bg-(--table-surface)',
		fixed === 'start'
			? 'left-[var(--table-fixed-offset,0px)]'
			: 'right-[var(--table-fixed-offset,0px)]',
		fixedRowStates,
		fixedShadow,
	);
}

const rowRule = cn(
	'after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-border',
	'[[data-slot=table-container][data-hoverable=true]>table>tbody>tr:hover>&]:after:opacity-0',
	'[[data-slot=table-container][data-hoverable=true]>table>tbody>tr:has(+_tr:hover)>&]:after:opacity-0',
	'[tr[data-selected]>&]:after:opacity-0',
	'[tr:has(+_tr[data-selected])>&]:after:opacity-0',
	'[tr[data-menu-open]>&]:after:opacity-0',
	'[tr:has(+_tr[data-menu-open])>&]:after:opacity-0',
);

export const tableCellVariants = tv({
	base: [
		'relative px-(--cell-px) py-(--cell-py) align-middle whitespace-nowrap tabular-nums',
		rowRule,
	],
	variants: {
		align: {
			start: 'text-start',
			center: 'text-center',
			end: 'text-end',
		},
	},
	defaultVariants: {
		align: 'start',
	},
});

export const ellipsisCell = 'max-w-[var(--cell-max-w,15rem)] overflow-hidden text-ellipsis';

export const rowCellEnds = '[&:first-child]:rounded-s-lg [&:last-child]:rounded-e-lg';

export const headControl = cn(
	'relative inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md',
	'text-muted-foreground transition-colors duration-(--duration-state)',
	'hover:bg-row-hover hover:text-foreground',
	'data-active:bg-row-hover data-active:text-foreground',
	'data-popup-open:bg-row-hover data-popup-open:text-foreground',
	'before:absolute before:-inset-1.5',
);
