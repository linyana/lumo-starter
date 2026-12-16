import { PreviewCard as BasePreviewCard } from '@base-ui/react/preview-card';
import type { ComponentProps } from 'react';
import { popup } from '@/lib/surface';
import { cn } from '@/lib/utils';

export type PreviewCardPopupProps = ComponentProps<typeof BasePreviewCard.Popup>;

export function PreviewCardPopup({ className, ...props }: PreviewCardPopupProps) {
	return (
		<BasePreviewCard.Popup
			data-slot="preview-card-popup"
			className={cn(
				'relative rounded-xl border bg-popover p-4 text-popover-foreground shadow-lg',
				'has-[>[data-slot=preview-card-viewport]]:p-0',
				'max-w-xs',
				popup,
				className,
			)}
			{...props}
		/>
	);
}
