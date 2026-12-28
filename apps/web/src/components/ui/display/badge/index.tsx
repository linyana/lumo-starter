import type { ComponentProps } from 'react';
import type { Color, Emphasis } from '@/lib/control';
import { cn } from '@/lib/utils';
import { badgeVariants } from './variants';

const LOOK = {
	secondary: { variant: 'solid', color: 'neutral' },
} as const;

export type BadgeProps = ComponentProps<'span'> & {
	variant?: Emphasis | 'secondary';
	color?: Color;
	size?: 'md' | 'sm';
	mono?: boolean;
};

export type BadgeVariant = NonNullable<BadgeProps['variant']>;
export type BadgeSize = NonNullable<BadgeProps['size']>;

export function Badge({
	className,
	variant = 'solid',
	color,
	size = 'md',
	mono = false,
	...props
}: BadgeProps) {
	const look: { variant: Emphasis; color: Color } | undefined = LOOK[variant as keyof typeof LOOK];
	const emphasisName = look === undefined ? (variant as Emphasis) : look.variant;
	const colorName = color ?? look?.color ?? 'primary';

	return (
		<span
			data-slot="badge"
			data-variant={variant}
			data-color={colorName}
			data-size={size}
			className={cn(
				badgeVariants({ variant: emphasisName, color: colorName, size, mono }),
				className,
			)}
			{...props}
		/>
	);
}
