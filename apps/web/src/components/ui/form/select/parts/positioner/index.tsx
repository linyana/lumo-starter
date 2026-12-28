import { Select as BaseSelect } from '@base-ui/react/select';
import type { ComponentProps } from 'react';
import { useDialogOverlayZ } from '@/components/ui/overlay/dialog/parts/layer';
import { positioner } from '@/lib/surface';
import { cn } from '@/lib/utils';

export type SelectPositionerProps = ComponentProps<typeof BaseSelect.Positioner>;

export function SelectPositioner({
	className,
	style,
	align = 'start',
	sideOffset = 6,
	alignItemWithTrigger = false,
	...props
}: SelectPositionerProps) {
	const zIndex = useDialogOverlayZ();

	return (
		<BaseSelect.Positioner
			data-slot="select-positioner"
			align={align}
			sideOffset={sideOffset}
			alignItemWithTrigger={alignItemWithTrigger}
			className={cn('outline-none', positioner, className)}
			style={{ zIndex, ...style }}
			{...props}
		/>
	);
}
