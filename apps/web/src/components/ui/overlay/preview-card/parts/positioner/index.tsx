import { PreviewCard as BasePreviewCard } from '@base-ui/react/preview-card';
import type { ComponentProps } from 'react';
import { useDialogOverlayZ } from '@/components/ui/overlay/dialog/parts/layer';
import { positioner } from '@/lib/surface';
import { cn } from '@/lib/utils';

export type PreviewCardPositionerProps = ComponentProps<typeof BasePreviewCard.Positioner>;

export function PreviewCardPositioner({
	className,
	style,
	sideOffset = 8,
	...props
}: PreviewCardPositionerProps) {
	const zIndex = useDialogOverlayZ();

	return (
		<BasePreviewCard.Positioner
			data-slot="preview-card-positioner"
			sideOffset={sideOffset}
			className={cn(positioner, className)}
			style={{ zIndex, ...style }}
			{...props}
		/>
	);
}
