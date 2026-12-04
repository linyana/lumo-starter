import { useState } from 'react';
import { Input } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf, textOf } from './util';

const Specimen = ({ props }: { props: DemoProps }) => {
	const [value, setValue] = useState('Rik Li');
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<label className="block space-y-1.5">
			<span className="text-sm font-medium">{textOf({ props, own: 'Display name' })}</span>
			<Input
				value={value}
				onChange={(event) => setValue(event.target.value)}
				placeholder="Name your workspace"
				clearable={on('clearable')}
				invalid={on('invalid')}
				loading={on('loading')}
			/>
		</label>
	);
};

const Stage = ({ props }: { props: DemoProps }) => (
	<div className="w-full max-w-sm">
		<Specimen props={props} />
	</div>
);

const demo: Demo = {
	overview: 'compact',
	controls: {
		clearable: { label: 'clearable', hint: 'the clear button takes the field’s own corner' },
		invalid: { label: 'invalid', hint: 'the field that offers it can also refuse' },
		loading: { label: 'loading', hint: 'the same corner, held by a spinner instead' },
	},
	hidden: [],
	props: { clearable: true },
	text: { title: 'Label', placeholder: 'Display name' },
	Stage,
	usage: (props) =>
		lines(
			`const [name, setName] = useState('Rik Li');`,
			'',
			'<Input',
			'  value={name}',
			'  onChange={(event) => setName(event.target.value)}',
			onOf({ props, key: 'clearable' }) && '  clearable',
			onOf({ props, key: 'invalid' }) && '  invalid',
			onOf({ props, key: 'loading' }) && '  loading',
			'/>',
		),
};

export default demo;
