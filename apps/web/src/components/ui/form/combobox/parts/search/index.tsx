import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import type { ComponentProps } from 'react';
import { tv, type VariantProps } from 'tailwind-variants';
import { cn } from '@/lib/utils';

export const comboboxSearchVariants = tv({
	base: [
		'min-w-16 flex-1 border-0 bg-transparent p-0 text-inherit',
		'outline-none placeholder:text-muted-foreground',
		'disabled:cursor-not-allowed',
	],
	variants: {
		size: {
			sm: 'h-6',
			md: 'h-7',
			lg: 'h-8',
		},
	},
	defaultVariants: {
		size: 'md',
	},
});

export type ComboboxSearchProps = Omit<
	ComponentProps<typeof BaseCombobox.Input>,
	'className' | 'size'
> &
	VariantProps<typeof comboboxSearchVariants> & {
		className?: string;
	};

export function ComboboxSearch({ className, size = 'md', ...props }: ComboboxSearchProps) {
	return (
		<BaseCombobox.Input
			data-slot="combobox-search"
			data-size={size}
			className={cn(comboboxSearchVariants({ size }), className)}
			{...props}
		/>
	);
}
