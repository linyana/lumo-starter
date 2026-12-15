import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type ComboboxPopupProps = Omit<ComponentProps<typeof BaseCombobox.Popup>, 'className'> & {
	className?: string;
};

export function ComboboxPopup({ className, ...props }: ComboboxPopupProps) {
	return (
		<BaseCombobox.Popup
			data-slot="combobox-popup"
			className={cn(
				'relative flex max-h-[min(var(--available-height),24.5rem)] w-(--anchor-width) max-w-(--available-width) flex-col',
				'overflow-clip rounded-lg border bg-popover text-popover-foreground shadow-lg outline-none',
				'origin-(--transform-origin) transition-[scale,opacity] duration-(--duration-overlay) ease-(--ease-overlay)',
				'data-starting-style:scale-95 data-starting-style:opacity-0',
				'data-ending-style:scale-95 data-ending-style:opacity-0',
				'data-instant:transition-none',
				className,
			)}
			{...props}
		/>
	);
}
