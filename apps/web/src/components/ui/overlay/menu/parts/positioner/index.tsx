import { Menu as BaseMenu } from '@base-ui/react/menu';
import type { ComponentProps } from 'react';
import { useDialogOverlayZ } from '@/components/ui/overlay/dialog/parts/layer';
import { positioner } from '@/lib/surface';
import { cn } from '@/lib/utils';

export type MenuPositionerProps = ComponentProps<typeof BaseMenu.Positioner>;

export function MenuPositioner({ className, style, ...props }: MenuPositionerProps) {
	const zIndex = useDialogOverlayZ();

	return (
		<BaseMenu.Positioner
			data-slot="menu-positioner"
			className={cn('outline-none', positioner, className)}
			style={{ zIndex, ...style }}
			{...props}
		/>
	);
}
