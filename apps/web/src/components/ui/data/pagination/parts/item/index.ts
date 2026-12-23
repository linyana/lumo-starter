import { tv } from 'tailwind-variants';
import { controlHeight, iconSlot, pressable, stateLayer } from '@/lib/control';
import { cn } from '@/lib/utils';
import type { PaginationState } from '../context';

export const paginationItemVariants = tv({
	base: [
		'inline-flex shrink-0 items-center justify-center rounded-md',
		'select-none whitespace-nowrap tabular-nums font-normal',
		'transition-[color,translate,scale] duration-(--duration-state)',
		iconSlot,
	],
	variants: {
		size: {
			sm: `${controlHeight.sm} min-w-(--control-h-sm) px-2 text-sm`,
			md: `${controlHeight.md} min-w-(--control-h-md) px-2.5 text-sm`,
			lg: `${controlHeight.lg} min-w-(--control-h-lg) px-3 text-base`,
		},
	},
	defaultVariants: {
		size: 'md',
	},
});

const paginationItemStates = cn(
	'relative cursor-pointer text-muted-foreground',
	'hover:text-foreground',
	stateLayer,
	pressable,
	'data-active:font-medium data-active:text-foreground',
	'data-active:after:opacity-(--state-layer-hover-opacity)',
	'data-active:hover:after:opacity-(--state-layer-selected-hover-opacity)',
	'data-disabled:pointer-events-none data-disabled:opacity-40',
);

export function itemOf({ size, className }: { size: PaginationState['size']; className?: string }) {
	return cn(paginationItemVariants({ size }), paginationItemStates, className);
}

export function heldBy({
	state,
	edge = false,
}: {
	state: PaginationState;
	edge?: boolean;
}): boolean {
	return state.busy || edge;
}
