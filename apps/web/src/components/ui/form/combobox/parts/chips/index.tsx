import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type ComboboxChipsProps = Omit<ComponentProps<typeof BaseCombobox.Chips>, 'className'> & {
	className?: string;
};

export function ComboboxChips({ className, ...props }: ComboboxChipsProps) {
	return (
		<BaseCombobox.Chips
			data-slot="combobox-chips"
			className={cn('flex min-w-0 flex-1 flex-wrap items-center gap-1', className)}
			{...props}
		/>
	);
}
