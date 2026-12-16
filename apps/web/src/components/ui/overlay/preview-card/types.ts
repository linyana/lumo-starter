import type { ReactElement, ReactNode } from 'react';
import type { SlotClassNames } from '@/components/types';
import type { PreviewCardPositionerProps } from './parts';

type PreviewCardPlacement = Pick<PreviewCardPositionerProps, 'side' | 'align'>;

export type PreviewCardSlots = 'popup' | 'arrow';

export type PreviewCardProps = PreviewCardPlacement & {
	content: ReactNode;
	children: ReactElement;
	arrow?: boolean;
	delay?: number;
	className?: string;
	classNames?: SlotClassNames<PreviewCardSlots>;
};
