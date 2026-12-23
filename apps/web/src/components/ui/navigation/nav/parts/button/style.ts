import { tv } from 'tailwind-variants';
import { iconSlot, stateLayer } from '@/lib/control';
import { cn } from '@/lib/utils';

export const activeRow = cn(
	'data-active:font-medium data-active:text-accent-foreground',
	'data-active:after:opacity-(--state-layer-hover-opacity)',
	'data-active:hover:after:opacity-(--state-layer-selected-hover-opacity)',
	'data-active:active:after:opacity-(--state-layer-pressed-opacity)',
);

export const trailRow = cn('data-trail:font-medium data-trail:text-accent-foreground');

export const navButtonVariants = tv({
	base: [
		'peer/nav-button relative flex w-full cursor-pointer items-center gap-2 overflow-hidden',
		'rounded-md p-2 text-left text-sm select-none',
		stateLayer,
		activeRow,
		trailRow,
		'data-disabled:pointer-events-none data-disabled:opacity-50',
		iconSlot,
		'group-data-[compact]:size-8! group-data-[compact]:justify-center',
		'group-data-[compact]:gap-0 group-data-[compact]:p-0!',
	],
	variants: {
		variant: {
			default: '',
			outline: 'border bg-background shadow-[0_0_0_1px_var(--border)]',
		},
		size: {
			sm: 'h-7 text-xs',
			md: 'h-8 text-sm',
			lg: 'h-12 text-sm',
		},
	},
	defaultVariants: {
		variant: 'default',
		size: 'md',
	},
});
