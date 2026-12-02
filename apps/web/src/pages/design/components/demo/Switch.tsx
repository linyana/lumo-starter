import { useState } from 'react';
import { Switch } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf, textOf } from './util';

const Stage = ({ props }: { props: DemoProps }) => {
	const [on, setOn] = useState(true);
	const live = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Switch
			label={textOf({ props, own: 'Email me when someone joins' })}
			value={live('checked') ? on : false}
			loading={live('loading')}
			disabled={live('disabled')}
			onChange={setOn}
		/>
	);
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
			`const [notify, setNotify] = useState(true);`,
			'',
			`<Switch`,
			`  label=${JSON.stringify(textOf({ props, own: 'Email me when someone joins' }))}`,
			`  value={${onOf({ props, key: 'checked' }) ? 'notify' : 'false'}}`,
			onOf({ props, key: 'loading' }) && `  loading`,
			onOf({ props, key: 'disabled' }) && `  disabled`,
			`  onChange={setNotify}`,
			`/>`,
		),
};

export default demo;
