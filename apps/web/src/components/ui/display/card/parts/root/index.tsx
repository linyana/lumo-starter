import type { ComponentProps } from 'react';
import { tv, type VariantProps } from 'tailwind-variants';
import { cn } from '@/lib/utils';

export const cardVariants = tv({
	base: [
		'group/card flex flex-col',
		'rounded-xl border border-border bg-card text-card-foreground [--surface:var(--card)]',
		'transition-[border-color,background-color,box-shadow] duration-(--duration-state)',
	],
	variants: {
		size: {
			sm: 'gap-4 py-4',
			md: 'gap-6 py-6',
		},
		hoverable: {
			true: 'hover:border-foreground/15',
		},
		/** A ring rather than a border: the card already spends its border on the theme edge. */
		selected: {
			true: 'bg-row-selected ring-2 ring-primary/40',
			false: '',
		},
	},
	defaultVariants: {
		size: 'md',
		hoverable: false,
		selected: false,
	},
});

export type CardRootProps = ComponentProps<'div'> & VariantProps<typeof cardVariants>;

export function CardRoot({
	className,
	size = 'md',
	hoverable = false,
	selected = false,
	...props
}: CardRootProps) {
	return (
		<div
			data-slot="card"
			data-size={size}
			data-hoverable={hoverable ? '' : undefined}
			data-selected={selected ? '' : undefined}
			className={cn(cardVariants({ size, hoverable, selected }), className)}
			{...props}
		/>
	);
}
