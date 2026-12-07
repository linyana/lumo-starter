import { useState } from 'react';
import { Field, Input } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf, textOf } from './util';

const Specimen = ({ props }: { props: DemoProps }) => {
	const [value, setValue] = useState('Rik Li');
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Field label={textOf({ props, own: 'Display name' })}>
			<Input
				value={value}
				onChange={(event) => setValue(event.target.value)}
				placeholder="Name your workspace"
				clearable={on('clearable')}
				invalid={on('invalid')}
				loading={on('loading')}
			/>
		</Field>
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
			'return (',
			`  <Field label={${JSON.stringify(textOf({ props, own: 'Display name' }))}}>`,
			'    <Input',
			'      value={name}',
			'      onChange={(event) => setName(event.target.value)}',
			'      placeholder="Name your workspace"',
			onOf({ props, key: 'clearable' }) && '      clearable',
			onOf({ props, key: 'invalid' }) && '      invalid',
			onOf({ props, key: 'loading' }) && '      loading',
			'    />',
			'  </Field>',
			');',
		),
};

export default demo;
