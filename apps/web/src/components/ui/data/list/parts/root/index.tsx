import type { ComponentProps } from 'react';
import { tv, type VariantProps } from 'tailwind-variants';
import { cn } from '@/lib/utils';

const listVariants = tv({
	base: 'flex min-h-0 min-w-0 flex-col text-sm',
	variants: {
		size: {
			sm: '[--row-px:--spacing(3)] [--row-py:--spacing(2)]',
			md: '[--row-px:--spacing(4)] [--row-py:--spacing(3)]',
		},
		variant: {
			plain: '',
			outlined: 'rounded-lg border bg-card text-card-foreground',
		},
	},
	defaultVariants: {
		size: 'md',
		variant: 'plain',
	},
});

export type ListRootProps = Omit<ComponentProps<'div'>, 'className'> &
	VariantProps<typeof listVariants> & { className?: string };

export function ListRoot({ size = 'md', variant = 'plain', className, ...props }: ListRootProps) {
	return (
		<div
			data-slot="list-root"
			data-size={size}
			data-variant={variant}
			className={cn(listVariants({ size, variant }), className)}
			{...props}
		/>
	);
}

export type ListViewportProps = Omit<ComponentProps<'div'>, 'className'> & { className?: string };

export function ListViewport({ className, ...props }: ListViewportProps) {
	return (
		<div
			data-slot="list-viewport"
			className={cn(
				// Padded (not pulled out by a negative margin) so the scrollbar stays inside bordered lists.
				'min-h-0 w-full flex-1 overflow-y-auto overscroll-contain p-1',
				'data-waiting:opacity-70 data-waiting:transition-opacity',
				className,
			)}
			{...props}
		/>
	);
}
