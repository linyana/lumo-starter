import { useState } from 'react';
import { Checkbox } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { choices } from '../../choice';
import { lines, offOf, onOf, textOf } from '../../util';

type Tri = 'checked' | 'unchecked' | 'indeterminate';

const initialState = (props: DemoProps): Tri => {
	const { tri } = props;
	return tri === 'unchecked' || tri === 'indeterminate' ? tri : 'checked';
};

const Specimen = ({ props, initial }: { props: DemoProps; initial: Tri }) => {
	const [state, setState] = useState(initial);
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Checkbox
			label={textOf({ props, own: 'Can invite members' })}
			value={state === 'checked'}
			indeterminate={state === 'indeterminate'}
			loading={on('loading')}
			disabled={on('disabled')}
			onChange={(checked) => setState(checked ? 'checked' : 'unchecked')}
		/>
	);
};

const Stage = ({ props }: { props: DemoProps }) => {
	const initial = initialState(props);
	return <Specimen key={initial} props={props} initial={initial} />;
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
	props: { tri: 'checked' },
	text: { title: 'Label', placeholder: 'Can invite members' },
	Stage,
	usage: (props) => {
		return lines(
			`const [state, setState] = useState<'checked' | 'unchecked' | 'indeterminate'>('${initialState(props)}');`,
			'',
			'return (',
			'  <Checkbox',
			`    label={${JSON.stringify(textOf({ props, own: 'Can invite members' }))}}`,
			`    value={state === 'checked'}`,
			`    indeterminate={state === 'indeterminate'}`,
			onOf({ props, key: 'loading' }) && '    loading',
			onOf({ props, key: 'disabled' }) && '    disabled',
			`    onChange={(checked) => setState(checked ? 'checked' : 'unchecked')}`,
			'  />',
			');',
		);
	},
};

export default demo;
