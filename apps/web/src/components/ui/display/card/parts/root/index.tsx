import type { ComponentProps } from 'react';
import { tv, type VariantProps } from 'tailwind-variants';
import { cn } from '@/lib/utils';

export const cardVariants = tv({
	base: [
		'group/card flex flex-col',
		'rounded-xl bg-card text-card-foreground [--surface:var(--card)]',
		'[--card-pad:--spacing(6)]',
		'transition-[border-color,background-color,box-shadow] duration-(--duration-state)',
	],
	variants: {
		surface: {
			// Backdrop is the gray page surface (`--layout-content`): its lightness already
			// separates the card, so a pale edge is enough.
			gray: 'border border-border-soft',
			// Backdrop is a white panel (dialog, popover) - same color as the card, so the edge
			// has to carry the separation alone.
			white: 'border border-border',
		},
		size: {
			sm: 'gap-4 py-4 [--card-pad:--spacing(4)]',
			md: 'gap-6 py-6',
		},
		hoverable: {
			true: 'hover:border-foreground/15',
		},
		/** A ring rather than a border: the surface already spends its border on the theme edge. */
		selected: {
			true: 'bg-row-selected ring-2 ring-primary/40',
			false: '',
		},
	},
	defaultVariants: {
		surface: 'gray',
		size: 'md',
		hoverable: false,
		selected: false,
	},
});

export type CardRootProps = ComponentProps<'div'> & VariantProps<typeof cardVariants>;

export function CardRoot({
	className,
	surface = 'gray',
	size = 'md',
	hoverable = false,
	selected = false,
	...props
}: CardRootProps) {
	return (
		<div
			data-slot="card"
			data-surface={surface}
			data-size={size}
			data-hoverable={hoverable ? '' : undefined}
			data-selected={selected ? '' : undefined}
			className={cn(cardVariants({ surface, size, hoverable, selected }), className)}
			{...props}
		/>
	);
}
