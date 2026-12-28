import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import type { ComponentProps } from 'react';
import { useDialogOverlayZ } from '@/components/ui/overlay/dialog/parts/layer';
import { cn } from '@/lib/utils';

export type ComboboxPositionerProps = ComponentProps<typeof BaseCombobox.Positioner>;

export function ComboboxPositioner({
	className,
	style,
	align = 'start',
	sideOffset = 6,
	...props
}: ComboboxPositionerProps) {
	const zIndex = useDialogOverlayZ();

	return (
		<BaseCombobox.Positioner
			data-slot="combobox-positioner"
			align={align}
			sideOffset={sideOffset}
			className={cn('outline-none', className)}
			style={{ zIndex, ...style }}
			{...props}
		/>
	);
}
