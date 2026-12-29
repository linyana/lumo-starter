import { useState } from 'react';
import { Segmented } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { choices } from '../../choice';
import { lines, offOf, onOf } from '../../util';

type Size = 'sm' | 'md' | 'lg';

const ranges = [
	{ value: 'day', label: 'Day' },
	{ value: 'week', label: 'Week' },
	{ value: 'month', label: 'Month' },
];

const sizeOf = (props: DemoProps): Size => (props.size as Size) ?? 'md';

const Stage = ({ props }: { props: DemoProps }) => {
	const [range, setRange] = useState('week');
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Segmented
			items={ranges}
			value={range}
			onChange={setRange}
			size={sizeOf(props)}
			orientation={on('vertical') ? 'vertical' : 'horizontal'}
			loading={on('loading')}
			disabled={on('disabled')}
			aria-label="Time range"
		/>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		size: choices(['sm', 'md', 'lg'], 'the height of a segment, from a dense row to a form row'),
		vertical: { label: 'vertical', hint: 'a stack, for a narrow rail' },
		loading: { label: 'loading', hint: 'a spinner after the track; the choice holds' },
		disabled: { label: 'disabled', hint: 'the whole control, as one decision' },
	},
	props: { size: 'md' },
	Stage,
	usage: (props) =>
		lines(
			'const ranges = [',
			"  { value: 'day', label: 'Day' },",
			"  { value: 'week', label: 'Week' },",
			"  { value: 'month', label: 'Month' },",
			'];',
			'',
			"const [range, setRange] = useState('week');",
			'',
			'return (',
			'  <Segmented',
			'    items={ranges}',
			'    value={range}',
			'    onChange={setRange}',
			sizeOf(props) !== 'md' && `    size="${sizeOf(props)}"`,
			onOf({ props, key: 'vertical' }) && '    orientation="vertical"',
			onOf({ props, key: 'loading' }) && '    loading',
			onOf({ props, key: 'disabled' }) && '    disabled',
			'    aria-label="Time range"',
			'  />',
			');',
		),
};

export default demo;
