import { useState } from 'react';
import { Switch } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf, textOf } from './util';

const Specimen = ({ props, initial }: { props: DemoProps; initial: boolean }) => {
	const [checked, setChecked] = useState(initial);
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Switch
			label={textOf({ props, own: 'Email me when someone joins' })}
			value={checked}
			loading={on('loading')}
			disabled={on('disabled')}
			onChange={setChecked}
		/>
	);
};

const Stage = ({ props }: { props: DemoProps }) => {
	const initial = onOf({ props, key: 'checked' });
	return <Specimen key={String(initial)} props={props} initial={initial} />;
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		checked: { label: 'on', hint: 'the committed state, not a preview of one' },
		loading: { label: 'loading', hint: 'a spinner in the thumb while the change saves' },
		disabled: { label: 'disabled', hint: 'the setting is decided somewhere else' },
	},
	hidden: [],
	props: { checked: true },
	text: { title: 'Label', placeholder: 'Email me when someone joins' },
	Stage,
	usage: (props) =>
		lines(
			`const [notify, setNotify] = useState(${onOf({ props, key: 'checked' })});`,
			'',
			'return (',
			'  <Switch',
			`    label={${JSON.stringify(textOf({ props, own: 'Email me when someone joins' }))}}`,
			'    value={notify}',
			'    onChange={setNotify}',
			onOf({ props, key: 'loading' }) && '    loading',
			onOf({ props, key: 'disabled' }) && '    disabled',
			'  />',
			');',
		),
};

export default demo;
