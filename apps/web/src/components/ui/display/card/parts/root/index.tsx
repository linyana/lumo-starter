import type { ComponentProps } from 'react';
import type { VariantProps } from 'tailwind-variants';
import { cn } from '@/lib/utils';
import { cardVariants } from './variants';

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
