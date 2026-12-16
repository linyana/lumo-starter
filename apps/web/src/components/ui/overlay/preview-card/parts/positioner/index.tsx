import { PreviewCard as BasePreviewCard } from '@base-ui/react/preview-card';
import type { ComponentProps } from 'react';
import { positioner } from '@/lib/surface';
import { cn } from '@/lib/utils';

export type PreviewCardPositionerProps = ComponentProps<typeof BasePreviewCard.Positioner>;

export function PreviewCardPositioner({
	className,
	sideOffset = 8,
	...props
}: PreviewCardPositionerProps) {
	return (
		<BasePreviewCard.Positioner
			data-slot="preview-card-positioner"
			sideOffset={sideOffset}
			className={cn('z-50', positioner, className)}
			{...props}
		/>
	);
}
