import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import type { ComponentProps } from 'react';
import { useDialogOverlayZ } from '@/components/ui/overlay/dialog/parts/layer';
import { positioner } from '@/lib/surface';
import { cn } from '@/lib/utils';

export type TooltipPositionerProps = ComponentProps<typeof BaseTooltip.Positioner>;

export function TooltipPositioner({
	className,
	style,
	sideOffset = 11,
	...props
}: TooltipPositionerProps) {
	const zIndex = useDialogOverlayZ(10);

	return (
		<BaseTooltip.Positioner
			data-slot="tooltip-positioner"
			sideOffset={sideOffset}
			className={cn(positioner, className)}
			style={{ zIndex, ...style }}
			{...props}
		/>
	);
}
