import { tv } from 'tailwind-variants';

export type TableSort = 'ascending' | 'descending' | 'none';

export const defaultSortDirections: TableSort[] = ['ascending', 'descending'];

export function syncScroll(box: HTMLElement) {
	const rest = box.scrollWidth - box.clientWidth - box.scrollLeft;
	const mark = ({ name, on }: { name: string; on: boolean }) => {
		if (on === box.hasAttribute(name)) return;
		if (on) box.setAttribute(name, '');
		else box.removeAttribute(name);
	};
	mark({ name: 'data-scrolled-start', on: box.scrollLeft > 1 });
	mark({ name: 'data-scrolled-end', on: rest > 1 });
}

const fixedOffset = '--table-fixed-offset';

export function place({ cell, offset }: { cell: HTMLTableCellElement; offset: number }) {
	const value = `${offset}px`;
	if (cell.style.getPropertyValue(fixedOffset) !== value)
		cell.style.setProperty(fixedOffset, value);
}

export const tableDensity = {
	sm: '[--cell-px:--spacing(3)] [--cell-py:--spacing(2)]',
	md: '[--cell-px:--spacing(4)] [--cell-py:--spacing(3)]',
	lg: '[--cell-px:--spacing(5)] [--cell-py:--spacing(4)]',
} as const;

export const tableVariants = tv({
	base: [
		'min-w-0 w-full overflow-x-auto overflow-y-hidden bg-(--table-surface) text-sm',
		'[&>table:has(>tfoot)>tbody>tr:last-child>*]:after:hidden',
	],
	variants: {
		size: tableDensity,
		variant: {
			borderless: '[--table-surface:var(--surface,var(--background))]',
			outlined: [
				'rounded-lg border text-card-foreground [--surface:var(--card)] [--table-surface:var(--card)]',
				'[&>table>tbody>tr:last-child>*]:after:hidden',
			],
			filled: [
				'rounded-lg [--surface:var(--muted)] [--table-surface:var(--muted)]',
				'[&>table>tbody>tr:last-child>*]:after:hidden',
			],
		},
	},
	defaultVariants: {
		size: 'md',
		variant: 'borderless',
	},
});
