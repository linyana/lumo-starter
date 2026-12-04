import { useState } from 'react';
import { Slider } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf } from './util';

const Specimen = ({ props }: { props: DemoProps }) => {
	const [value, setValue] = useState(Number(props.step ?? 1) > 1 ? 40 : 47);
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Slider
			label="Seat limit"
			value={value}
			onChange={(next) => setValue(typeof next === 'number' ? next : (next[0] ?? 0))}
			max={100}
			step={Number(props.step ?? 1)}
			orientation={on('vertical') ? 'vertical' : 'horizontal'}
			loading={on('loading')}
			disabled={on('disabled')}
		/>
	);
};

const Stage = ({ props }: { props: DemoProps }) => (
	<div className="w-full max-w-xs">
		<Specimen props={props} />
	</div>
);

const demo: Demo = {
	overview: 'regular',
	controls: {
		step: choices(['1', '10'], 'a step of 10 is coarse values for a coarse setting'),
		vertical: { label: 'vertical', hint: 'a value read as height: volume, zoom' },
		loading: { label: 'loading', hint: 'the thumb becomes a spinner while it saves' },
		disabled: { label: 'disabled', hint: 'a readout of where the value stands' },
	},
	hidden: [],
	props: { step: '1' },
	Stage,
	usage: (props) =>
		lines(
			`const [seats, setSeats] = useState(10);`,
			'',
			`<Slider`,
			`  label="Seat limit"`,
			`  value={seats}`,
			`  onChange={setSeats}`,
			`  max={100}`,
			`  step={${Number(props.step)}}`,
			onOf({ props, key: 'vertical' }) && `  orientation="vertical"`,
			onOf({ props, key: 'loading' }) && `  loading`,
			onOf({ props, key: 'disabled' }) && `  disabled`,
			`/>`,
		),
};

export default demo;
