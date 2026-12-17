import type { Picker } from '@/components';
import type { DemoProps } from '../../../registry';

export const pickers = ['date', 'month', 'year'] as const;

export const pickerOf = (props: DemoProps): Picker =>
	pickers.find((picker) => picker === props.picker) ?? 'date';
