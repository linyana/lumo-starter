import { useState } from 'react';
import { Textarea } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf } from './util';

type Size = 'sm' | 'md' | 'lg';

const Specimen = ({ props }: { props: DemoProps }) => {
	const [value, setValue] = useState('Welcome aboard — ping #general if you need anything.');
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Textarea
			size={(props.size as Size) ?? 'md'}
			value={value}
			onChange={(event) => setValue(event.target.value)}
			placeholder="Welcome message sent with every invite"
			clearable={on('clearable')}
			loading={on('loading')}
			disabled={on('disabled')}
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
		size: choices(['sm', 'md', 'lg'], 'md is the smallest height; it still grows as text is typed'),
		clearable: { label: 'clearable', hint: 'a clear button in the corner once there is text' },
		loading: { label: 'loading', hint: 'a spinner in the corner; the text holds' },
		disabled: { label: 'disabled', hint: 'half opacity, out of the tab order' },
	},
	hidden: [],
	props: { size: 'md', clearable: true },
	Stage,
	usage: (props) =>
		lines(
			"const [note, setNote] = useState('Welcome aboard — ping #general if you need anything.');",
			'',
			'return (',
			'  <Textarea',
			props.size !== undefined && props.size !== 'md' && `    size=${JSON.stringify(props.size)}`,
			'    placeholder="Welcome message sent with every invite"',
			'    value={note}',
			'    onChange={(event) => setNote(event.target.value)}',
			onOf({ props, key: 'clearable' }) && '    clearable',
			onOf({ props, key: 'loading' }) && '    loading',
			onOf({ props, key: 'disabled' }) && '    disabled',
			'  />',
			');',
		),
};

export default demo;
