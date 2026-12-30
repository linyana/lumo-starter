import type { ReactNode } from 'react';
import type { SlotClassNames } from '@/components/types';
import type { SegmentedRootProps, SegmentedSize } from './parts';

type SegmentedRootPicked<Value extends string> = Pick<
	SegmentedRootProps<Value>,
	'value' | 'defaultValue' | 'disabled' | 'orientation' | 'loopFocus'
> & {
	onChange?: SegmentedRootProps<Value>['onValueChange'];
	loading?: boolean;
	block?: boolean;
	size?: SegmentedSize;
};

export type SegmentedItem<Value extends string = string> = {
	value: Value;
	label?: ReactNode;
	icon?: ReactNode;
	disabled?: boolean;
	className?: string;
	'aria-label'?: string;
};

export type SegmentedSlots = 'root' | 'indicator' | 'item';

export type SegmentedProps<Value extends string = string> = SegmentedRootPicked<Value> & {
	items: SegmentedItem<Value>[];
	'aria-label'?: string;
	className?: string;
	classNames?: SlotClassNames<SegmentedSlots>;
};
