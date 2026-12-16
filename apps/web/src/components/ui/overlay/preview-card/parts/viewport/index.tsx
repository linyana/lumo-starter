import { PreviewCard as BasePreviewCard } from '@base-ui/react/preview-card';
import type { ComponentProps } from 'react';
import { viewport } from '@/lib/surface';
import { cn } from '@/lib/utils';

export type PreviewCardViewportProps = ComponentProps<typeof BasePreviewCard.Viewport>;

export function PreviewCardViewport({ className, ...props }: PreviewCardViewportProps) {
	return (
		<BasePreviewCard.Viewport
			data-slot="preview-card-viewport"
			className={cn(viewport, '[--viewport-inline-padding:--spacing(4)] py-4', className)}
			{...props}
		/>
	);
}
