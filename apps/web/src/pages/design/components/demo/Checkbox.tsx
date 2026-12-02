import { useState } from 'react';
import { Checkbox } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf, textOf } from './util';

type Tri = 'checked' | 'unchecked' | 'indeterminate';

const Stage = ({ props }: { props: DemoProps }) => {
	const [checked, setChecked] = useState(true);
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);
	const tri = props.tri as Tri;

	return (
		<Checkbox
			label={textOf({ props, own: 'Can invite members' })}
			value={tri === 'checked' ? checked : undefined}
			indeterminate={tri === 'indeterminate'}
			loading={on('loading')}
			disabled={on('disabled')}
			onChange={setChecked}
		/>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		tri: choices(
			['checked', 'unchecked', 'indeterminate'],
			'indeterminate: some of what it groups, not all',
		),
		loading: { label: 'loading', hint: 'a spinner in the box while the answer saves' },
		disabled: { label: 'disabled', hint: 'half opacity, never focusable' },
	},
	hidden: [],
	props: { tri: 'checked' },
	text: { title: 'Label', placeholder: 'Can invite members' },
	Stage,
	usage: (props) => {
		const checked = props.tri === 'checked';
		const indeterminate = props.tri === 'indeterminate';

		return lines(
			'const [granted, setGranted] = useState(true);',
			'',
			'<Checkbox',
			`  label=${JSON.stringify(textOf({ props, own: 'Can invite members' }))}`,
			checked && '  value={granted}',
			indeterminate && '  indeterminate',
			onOf({ props, key: 'loading' }) && '  loading',
			onOf({ props, key: 'disabled' }) && '  disabled',
			'  onChange={setGranted}',
			'/>',
		);
	},
};

export default demo;
