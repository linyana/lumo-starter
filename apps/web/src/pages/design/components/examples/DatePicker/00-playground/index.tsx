import { useState } from 'react';
import { DatePicker } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { choices } from '../../choice';
import { lines, onOf } from '../../util';
import { pickerOf, pickers } from '../common';

const DueDate = ({ props }: { props: DemoProps }) => {
	const [date, setDate] = useState<Date | null>(new Date());

	return (
		<DatePicker
			value={date}
			onChange={setDate}
			picker={pickerOf(props)}
			placeholder="Due date"
			clearable={onOf({ props, key: 'clearable' })}
			showToday={onOf({ props, key: 'today' })}
			invalid={onOf({ props, key: 'invalid' })}
			disabled={onOf({ props, key: 'disabled' })}
			classNames={{ trigger: 'w-56' }}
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
		'    placeholder="Due date"',
		onOf({ props, key: 'clearable' }) && '    clearable',
		!onOf({ props, key: 'today' }) && '    showToday={false}',
		onOf({ props, key: 'invalid' }) && '    invalid',
		onOf({ props, key: 'disabled' }) && '    disabled',
		'  />',
		');',
	);

const dueProps: DemoProps = {
	picker: 'date',
	clearable: true,
	today: true,
	invalid: false,
	disabled: false,
};

const demo: Demo = {
	overview: 'compact',
	title: 'Due date',
	note: 'Type a date or choose one from the calendar.',
	controls: {
		picker: choices(pickers, 'date, month, or year: the panel and the value share the grain'),
		clearable: { hint: 'a clear button once a date is chosen' },
		today: {
			label: 'showToday',
			hint: 'the Today link in the calendar footer',
			when: (props) => 'today' in props,
		},
		invalid: { hint: 'the trigger edge turns destructive' },
		disabled: { hint: 'nothing opens; the value stays readable' },
	},
	props: dueProps,
	Stage: DueDate,
	usage: dueCode,
};

export default demo;
