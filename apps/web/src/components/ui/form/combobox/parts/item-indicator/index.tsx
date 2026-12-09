import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import { Check } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { iconSlot } from '@/lib/control';
import { cn } from '@/lib/utils';

export type ComboboxItemIndicatorProps = Omit<
	ComponentProps<typeof BaseCombobox.ItemIndicator>,
	'className'
> & {
	className?: string;
	children?: ReactNode;
};

export function ComboboxItemIndicator({
	className,
	children,
	...props
}: ComboboxItemIndicatorProps) {
	return (
		<BaseCombobox.ItemIndicator
			data-slot="combobox-item-indicator"
			className={cn('flex shrink-0 items-center text-primary', iconSlot, className)}
			{...props}
		>
			{children ?? <Check />}
		</BaseCombobox.ItemIndicator>
	);
}
