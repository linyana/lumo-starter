import { Toggle as BaseToggle, type ToggleProps as BaseToggleProps } from '@base-ui/react/toggle';
import type { VariantProps } from 'tailwind-variants';
import { ControlLoading } from '@/components/ui/form/loading';
import { cn } from '@/lib/utils';
import { toggleVariants } from './variants';

export type ToggleVariant = 'ghost' | 'outline';
export type ToggleSize = 'sm' | 'md' | 'lg' | 'icon';

export type ToggleProps<Value extends string = string> = Omit<BaseToggleProps<Value>, 'className'> &
	VariantProps<typeof toggleVariants> & {
		className?: string;
		loading?: boolean;
	};

export function Toggle<Value extends string>({
	className,
	variant = 'ghost',
	size = 'md',
	loading = false,
	disabled = false,
	children,
	...props
}: ToggleProps<Value>) {
	return (
		<BaseToggle
			data-slot="toggle"
			data-variant={variant}
			data-size={size}
			data-loading={loading ? '' : undefined}
			aria-busy={loading || undefined}
			disabled={disabled || loading}
			className={cn(toggleVariants({ variant, size }), className)}
			{...props}
		>
			{loading ? <ControlLoading loading>{children}</ControlLoading> : children}
		</BaseToggle>
	);
}
