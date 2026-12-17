import { useState } from 'react';
import { DateRangePicker, type DateRange } from '@/components';
import type { DemoProps, DemoScenario } from '../../../registry';
import { lines, onOf } from '../../util';
import { pickerOf } from '../common';

const Reporting = ({ props }: { props: DemoProps }) => {
	const to = new Date();
	const from = new Date(to.getFullYear(), to.getMonth(), to.getDate() - 6);
	const [range, setRange] = useState<DateRange | null>([from, to]);

	return (
		<DateRangePicker
			value={range}
			onChange={setRange}
			picker={pickerOf(props)}
			separator="→"
			startPlaceholder="From"
			endPlaceholder="To"
			clearable={onOf({ props, key: 'clearable' })}
			invalid={onOf({ props, key: 'invalid' })}
			disabled={onOf({ props, key: 'disabled' })}
			presets={[
				{ label: 'Last 7 days', value: [new Date(Date.now() - 6 * 864e5), new Date()] },
				{ label: 'Last 30 days', value: [new Date(Date.now() - 29 * 864e5), new Date()] },
				{
					label: 'This month',
					value: [new Date(new Date().getFullYear(), new Date().getMonth(), 1), new Date()],
				},
			]}
			classNames={{ trigger: 'w-80 max-w-full' }}
		/>
	);
};

const rangeCode = (props: DemoProps): string =>
	lines(
		'const to = new Date();',
		'const from = new Date(to.getFullYear(), to.getMonth(), to.getDate() - 6);',
		'const [range, setRange] = useState<DateRange | null>([from, to]);',
		'',
		'return (',
		'  <DateRangePicker',
		'    value={range}',
		'    onChange={setRange}',
		props.picker !== undefined && props.picker !== 'date'
			? `    picker=${JSON.stringify(props.picker)}`
			: undefined,
		'    startPlaceholder="From"',
		'    endPlaceholder="To"',
		onOf({ props, key: 'clearable' }) && '    clearable',
		onOf({ props, key: 'invalid' }) && '    invalid',
		onOf({ props, key: 'disabled' }) && '    disabled',
		"    presets={[{ label: 'Last 7 days', value: [from, to] }]}",
		'  />',
		');',
	);

const rangeProps: DemoProps = {
	picker: 'date',
	clearable: true,
	invalid: false,
	disabled: false,
};

const scenario: DemoScenario = {
	title: 'Reporting period',
	note: 'Pick both ends of a date range or choose a preset such as Last 7 days.',
	code: rangeCode,
	props: rangeProps,
	Preview: Reporting,
};

export default scenario;
