import { useState } from 'react';
import { DatePicker, DateRangePicker, type DateRange, type Picker } from '@/components';
import type { Demo, DemoProps, DemoScenario } from '../registry';
import { choices } from './choice';
import { lines, onOf } from './util';

const pickers = ['date', 'month', 'year'] as const;
const sizes = ['sm', 'md', 'lg'] as const;

const pickerOf = (props: DemoProps): Picker =>
	pickers.find((picker) => picker === props.picker) ?? 'date';

const sizeOf = (props: DemoProps): (typeof sizes)[number] =>
	sizes.find((size) => size === props.size) ?? 'md';

const dayOffset = (days: number): Date => {
	const now = new Date();
	return new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
};

const startOfRange = (): Date => {
	const now = new Date();
	return new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - 11));
};

const DueDate = ({ props }: { props: DemoProps }) => {
	const [date, setDate] = useState<Date | null>(new Date());

	return (
		<DatePicker
			value={date}
			onChange={setDate}
			picker={pickerOf(props)}
			size={sizeOf(props)}
			placeholder="Due date"
			clearable={onOf({ props, key: 'clearable' })}
			showToday={onOf({ props, key: 'today' })}
			invalid={onOf({ props, key: 'invalid' })}
			disabled={onOf({ props, key: 'disabled' })}
			classNames={{ trigger: 'w-56' }}
		/>
	);
};

const Reporting = ({ props }: { props: DemoProps }) => {
	const [range, setRange] = useState<DateRange | null>(() => [startOfRange(), dayOffset(0)]);

	return (
		<DateRangePicker
			value={range}
			onChange={setRange}
			picker={pickerOf(props)}
			size={sizeOf(props)}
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
			classNames={{ trigger: 'w-80' }}
		/>
	);
};

const dueCode = (props: DemoProps): string =>
	lines(
		'const [date, setDate] = useState<Date | null>(new Date());',
		'',
		'return (',
		'  <DatePicker',
		'    value={date}',
		'    onChange={setDate}',
		props.picker !== undefined && props.picker !== 'date'
			? `    picker=${JSON.stringify(props.picker)}`
			: undefined,
		props.size !== undefined && props.size !== 'md'
			? `    size=${JSON.stringify(props.size)}`
			: undefined,
		'    placeholder="Due date"',
		onOf({ props, key: 'clearable' }) && '    clearable',
		!onOf({ props, key: 'today' }) && '    showToday={false}',
		onOf({ props, key: 'invalid' }) && '    invalid',
		onOf({ props, key: 'disabled' }) && '    disabled',
		'  />',
		');',
	);

const rangeCode = (props: DemoProps): string =>
	lines(
		'const [range, setRange] = useState<DateRange | null>([from, to]);',
		"const presets = [{ label: 'Last 7 days', value: [from, to] }];",
		'',
		'return (',
		'  <DateRangePicker',
		'    value={range}',
		'    onChange={setRange}',
		props.picker !== undefined && props.picker !== 'date'
			? `    picker=${JSON.stringify(props.picker)}`
			: undefined,
		props.size !== undefined && props.size !== 'md'
			? `    size=${JSON.stringify(props.size)}`
			: undefined,
		'    startPlaceholder="From"',
		'    endPlaceholder="To"',
		onOf({ props, key: 'clearable' }) && '    clearable',
		onOf({ props, key: 'invalid' }) && '    invalid',
		onOf({ props, key: 'disabled' }) && '    disabled',
		'    presets={presets}',
		'  />',
		');',
	);

const dueProps: DemoProps = {
	picker: 'date',
	size: 'md',
	clearable: true,
	today: true,
	invalid: false,
	disabled: false,
};

const rangeProps: DemoProps = {
	picker: 'date',
	size: 'md',
	clearable: true,
	invalid: false,
	disabled: false,
};

const scenarios: DemoScenario[] = [
	{
		title: 'Due date',
		note: 'one day, typed into the field or picked from the calendar',
		code: dueCode,
		props: dueProps,
		render: ({ props }) => <DueDate props={props} />,
	},
	{
		title: 'Reporting period',
		note: 'two ends of a range, with presets for the periods a page repeats',
		code: rangeCode,
		props: rangeProps,
		render: ({ props }) => <Reporting props={props} />,
	},
];

const demo: Demo = {
	overview: 'compact',
	controls: {
		picker: choices(pickers, 'date, month, or year: the panel and the value share the grain'),
		size: choices(sizes, 'sm, md, lg: the trigger height and text'),
		clearable: { hint: 'a clear button once a date is chosen' },
		today: { label: 'showToday', hint: 'the Today link in the calendar footer' },
		invalid: { hint: 'the trigger edge turns destructive' },
		disabled: { hint: 'nothing opens; the value stays readable' },
	},
	hidden: [],
	props: dueProps,
	Stage: DueDate,
	scenarios,
	usage: dueCode,
};

export default demo;
