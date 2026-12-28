import { Popover as BasePopover } from '@base-ui/react/popover';
import type { ComponentProps } from 'react';
import { useDialogOverlayZ } from '@/components/ui/overlay/dialog/parts/layer';
import { positioner } from '@/lib/surface';
import { cn } from '@/lib/utils';

export type PopoverPositionerProps = ComponentProps<typeof BasePopover.Positioner>;

export function PopoverPositioner({
	className,
	style,
	sideOffset = 8,
	...props
}: PopoverPositionerProps) {
	const zIndex = useDialogOverlayZ();

	return (
		<BasePopover.Positioner
			data-slot="popover-positioner"
			sideOffset={sideOffset}
			className={cn(positioner, 'duration-(--duration-state)', className)}
			style={{ zIndex, ...style }}
			{...props}
		/>
	);
}
