import { PreviewCard as BasePreviewCard } from '@base-ui/react/preview-card';
import type { ComponentProps } from 'react';
import { arrow } from '@/lib/surface';
import { cn } from '@/lib/utils';

export type PreviewCardArrowProps = ComponentProps<typeof BasePreviewCard.Arrow>;

export function PreviewCardArrow({ className, ...props }: PreviewCardArrowProps) {
	return (
		<BasePreviewCard.Arrow
			data-slot="preview-card-arrow"
			className={cn(arrow, 'before:border before:border-border before:bg-popover', className)}
			{...props}
		/>
	);
}
