import { Button as BaseButton } from '@base-ui/react/button';
import type { ComponentProps, ReactNode } from 'react';
import { Spinner } from '@/components/ui/feedback/spinner';
import { cn } from '@/lib/utils';
import { buttonVariants } from './variants';

export type ButtonProps = Omit<ComponentProps<typeof BaseButton>, 'className'> & {
	className?: string;
	icon?: ReactNode;
	loadingIcon?: ReactNode;
	loading?: boolean;
	pressable?: boolean;
	variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'link';
	size?: 'default' | '2xs' | 'xs' | 'sm' | 'md' | 'lg';
	color?: 'destructive' | 'muted';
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
