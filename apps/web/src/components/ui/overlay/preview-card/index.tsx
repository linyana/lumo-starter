import { cn } from '@/lib/utils';
import {
	PreviewCardArrow,
	PreviewCardPopup,
	PreviewCardPortal,
	PreviewCardPositioner,
	PreviewCardRoot,
	PreviewCardTrigger,
} from './parts';
import type { PreviewCardProps } from './types';

export const PreviewCard = ({
	content,
	children,
	side = 'bottom',
	align = 'start',
	arrow = false,
	delay = 200,
	className,
	classNames,
}: PreviewCardProps) => (
	<PreviewCardRoot>
		<PreviewCardTrigger render={children} delay={delay} />
		<PreviewCardPortal>
			<PreviewCardPositioner side={side} align={align}>
				<PreviewCardPopup className={cn(className, classNames?.popup)}>
					{content}
					{arrow && <PreviewCardArrow className={classNames?.arrow} />}
				</PreviewCardPopup>
			</PreviewCardPositioner>
		</PreviewCardPortal>
	</PreviewCardRoot>
);
