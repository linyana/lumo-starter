import { Button as BaseButton } from '@base-ui/react/button';
import type { ComponentProps, ReactNode } from 'react';
import { tv } from 'tailwind-variants';
import { Spinner } from '@/components/ui/feedback/spinner';
import {
	controlBox,
	controlMinHeight,
	fieldText,
	iconSlot,
	pressable as pressStyles,
	stateLayer,
} from '@/lib/control';
import { cn } from '@/lib/utils';

export const buttonVariants = tv({
	base: [
		'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap',
		'relative rounded-md font-medium select-none',
		'transition-[color,background-color,border-color,translate,scale]',
		'ease-(--ease-spring) duration-(--duration-state)',
		stateLayer,
		'data-pressed:after:opacity-(--state-layer-hover-opacity)',
		'data-popup-open:after:opacity-(--state-layer-hover-opacity)',
		'disabled:pointer-events-none',
		'data-disabled:not-data-loading:opacity-50',
		'data-disabled:not-data-loading:cursor-not-allowed',
		'data-loading:cursor-progress',
		iconSlot,
		"[&_svg:not([class*='stroke-'])]:stroke-[1.85]",
		'cursor-pointer',
	],
	variants: {
		// Kept apart from `variant` because a row or an input-shaped trigger must not shrink on press.
		pressable: {
			true: pressStyles,
			false: '',
		},
		variant: {
			default: 'bg-primary text-primary-foreground',
			secondary: 'bg-secondary text-secondary-foreground',
			outline: 'border bg-background',
			ghost: 'bg-transparent',
			link: 'text-primary underline-offset-4 hover:underline after:hidden',
		},
		size: {
			xs: `gap-1 ${fieldText.xs}`,
			sm: `gap-1.5 ${fieldText.sm}`,
			md: fieldText.md,
			lg: fieldText.lg,
		},
		iconOnly: {
			true: '',
			false: '',
		},
		color: {
			destructive: '',
		},
	},
	compoundVariants: [
		{
			iconOnly: false,
			size: 'xs',
			class: `${controlMinHeight.xs} px-2 has-data-[icon=start]:ps-1.5 has-data-[icon=end]:pe-1.5`,
		},
		{
			iconOnly: false,
			size: 'sm',
			class: `${controlMinHeight.sm} px-3 has-data-[icon=start]:ps-2 has-data-[icon=end]:pe-2`,
		},
		{
			iconOnly: false,
			size: 'md',
			class: `${controlMinHeight.md} px-4 has-data-[icon=start]:ps-3 has-data-[icon=end]:pe-3`,
		},
		{
			iconOnly: false,
			size: 'lg',
			class: `${controlMinHeight.lg} px-6 has-data-[icon=start]:ps-5 has-data-[icon=end]:pe-5`,
		},
		{ iconOnly: true, size: 'xs', class: `${controlBox.xs} p-0` },
		{ iconOnly: true, size: 'sm', class: `${controlBox.sm} p-0` },
		{ iconOnly: true, size: 'md', class: `${controlBox.md} p-0` },
		{ iconOnly: true, size: 'lg', class: `${controlBox.lg} p-0` },
		{
			variant: 'default',
			class: [
				'[--state-layer-hover-opacity:var(--state-layer-fill-hover-opacity)]',
				'[--state-layer-pressed-opacity:var(--state-layer-fill-pressed-opacity)]',
			],
		},
		{
			color: 'destructive',
			variant: 'default',
			class: 'bg-destructive text-destructive-foreground',
		},
		{ color: 'destructive', variant: 'secondary', class: 'bg-destructive/10 text-destructive' },
		{ color: 'destructive', variant: 'outline', class: 'border-destructive text-destructive' },
		{ color: 'destructive', variant: 'ghost', class: 'text-destructive' },
		{ color: 'destructive', variant: 'link', class: 'text-destructive' },
	],
	defaultVariants: {
		variant: 'default',
		size: 'md',
		iconOnly: false,
		pressable: true,
	},
});

export type ButtonProps = Omit<ComponentProps<typeof BaseButton>, 'className'> & {
	className?: string;
	icon?: ReactNode;
	loadingIcon?: ReactNode;
	loading?: boolean;
	pressable?: boolean;
	variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'link';
	size?: 'default' | 'xs' | 'sm' | 'md' | 'lg';
	color?: 'destructive';
};

export type ButtonVariant = NonNullable<ButtonProps['variant']>;
export type ButtonSize = NonNullable<ButtonProps['size']>;
export type ButtonColor = NonNullable<ButtonProps['color']>;

export function Button({
	className,
	variant = 'default',
	size = 'md',
	color,
	pressable = true,
	icon = null,
	loadingIcon,
	loading = false,
	type = 'button',
	disabled = false,
	children,
	...props
}: ButtonProps) {
	const spinner = loadingIcon ?? <Spinner size={1} label={null} />;
	const hasChildren =
		children !== undefined && children !== null && children !== false && children !== '';
	const iconOnly = !hasChildren && (Boolean(icon) || loading);
	const resolvedSize = size === 'default' ? 'md' : size;

	return (
		<BaseButton
			data-slot="button"
			type={type}
			data-variant={variant}
			data-color={color}
			data-size={size}
			data-loading={loading ? '' : undefined}
			aria-busy={loading || undefined}
			disabled={disabled || loading}
			focusableWhenDisabled={loading || undefined}
			className={cn(
				buttonVariants({ variant, size: resolvedSize, iconOnly, color, pressable }),
				className,
			)}
			{...props}
		>
			{icon ? (
				<>
					<span data-icon="start" className="contents">
						{loading ? spinner : icon}
					</span>
					{children}
				</>
			) : loading ? (
				<span data-slot="button-content" className="w-full grid">
					<span className="col-start-1 row-start-1 opacity-0">{children}</span>
					<span className="col-start-1 row-start-1 flex place-self-center">{spinner}</span>
				</span>
			) : (
				children
			)}
		</BaseButton>
	);
}
