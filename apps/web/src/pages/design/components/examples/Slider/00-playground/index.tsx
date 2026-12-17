import { useState } from 'react';
import { Slider } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { choices } from '../../choice';
import { lines, offOf, onOf } from '../../util';

const stepOf = (props: DemoProps): number => (props.step === '10' ? 10 : 1);

const Specimen = ({ props }: { props: DemoProps }) => {
	const step = stepOf(props);
	const [value, setValue] = useState(47);
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Slider
			label="Seat limit"
			value={Math.round(value / step) * step}
			onChange={(next) => {
				if (typeof next === 'number') setValue(next);
			}}
			max={100}
			step={step}
			orientation={on('vertical') ? 'vertical' : 'horizontal'}
			classNames={on('vertical') ? { control: 'h-32' } : undefined}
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
	props: { step: '1' },
	Stage,
	usage: (props) =>
		lines(
			`const [seats, setSeats] = useState(${stepOf(props) === 10 ? 50 : 47});`,
			'',
			'return (',
			'  <Slider',
			'    label="Seat limit"',
			'    value={seats}',
			'    onChange={(next) => {',
			"      if (typeof next === 'number') setSeats(next);",
			'    }}',
			stepOf(props) !== 1 && `    step={${stepOf(props)}}`,
			onOf({ props, key: 'vertical' }) && '    orientation="vertical"',
			onOf({ props, key: 'vertical' }) && '    classNames={{ control: "h-32" }}',
			onOf({ props, key: 'loading' }) && '    loading',
			onOf({ props, key: 'disabled' }) && '    disabled',
			'  />',
			');',
		),
};

export default demo;
