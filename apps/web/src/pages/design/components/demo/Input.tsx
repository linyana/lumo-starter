import { useState } from 'react';
import { Input } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf } from './util';

type Size = 'sm' | 'md' | 'lg';

const Specimen = ({ props }: { props: DemoProps }) => {
	const [value, setValue] = useState('Rik Li');
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Input
			size={(props.size as Size) ?? 'md'}
			value={value}
			onChange={(event) => setValue(event.target.value)}
			placeholder="name@company.com"
			clearable={on('clearable')}
			invalid={on('invalid')}
			loading={on('loading')}
			disabled={on('disabled')}
			readOnly={on('readOnly')}
		/>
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
		size: choices(['sm', 'md', 'lg'], 'md is 36 tall; the padding follows'),
		clearable: { label: 'clearable', hint: 'a clear button, once there is text' },
		invalid: { label: 'invalid', hint: 'aria-invalid: the edge turns destructive' },
		loading: { label: 'loading', hint: 'a spinner in the clear slot; the value holds' },
		disabled: { label: 'disabled', hint: 'half opacity, out of the tab order' },
		readOnly: { label: 'readOnly', hint: 'tinted, focusable, not editable' },
	},
	hidden: [],
	props: { size: 'md', clearable: true },
	Stage,
	usage: (props) =>
		lines(
			"const [name, setName] = useState('Rik Li');",
			'',
			'return (',
			'  <Input',
			props.size !== undefined && props.size !== 'md' && `    size=${JSON.stringify(props.size)}`,
			'    value={name}',
			'    onChange={(event) => setName(event.target.value)}',
			'    placeholder="name@company.com"',
			onOf({ props, key: 'clearable' }) && '    clearable',
			onOf({ props, key: 'invalid' }) && '    invalid',
			onOf({ props, key: 'loading' }) && '    loading',
			onOf({ props, key: 'disabled' }) && '    disabled',
			onOf({ props, key: 'readOnly' }) && '    readOnly',
			'  />',
			');',
		),
};

export default demo;
