import { useState } from 'react';
import { RadioGroup } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf } from './util';

const roles = [
	{ value: 'owner', label: 'Owner' },
	{ value: 'admin', label: 'Admin' },
	{ value: 'member', label: 'Member', disabled: true },
];

const Stage = ({ props }: { props: DemoProps }) => {
	const [role, setRole] = useState('admin');
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<RadioGroup
			options={roles}
			value={role}
			onChange={(next) => setRole(next)}
			aria-label="Default role"
			loading={on('loading')}
			disabled={on('disabled')}
			className={on('inline') ? 'flex flex-wrap gap-x-4' : undefined}
		/>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		loading: { label: 'loading', hint: 'the chosen dot holds a spinner while it saves' },
		disabled: { label: 'disabled', hint: 'the group, as one decision' },
		inline: { label: 'inline', hint: 'three short answers fit on one line' },
	},
	hidden: [],
	props: {},
	Stage,
	usage: (props) =>
		lines(
			'const roles = [',
			`  { value: 'owner', label: 'Owner' },`,
			`  { value: 'admin', label: 'Admin' },`,
			`  { value: 'member', label: 'Member', disabled: true },`,
			'];',
			'',
			`const [role, setRole] = useState('admin');`,
			'',
			'return (',
			'  <RadioGroup',
			'    options={roles}',
			'    value={role}',
			'    onChange={setRole}',
			'    aria-label="Default role"',
			onOf({ props, key: 'loading' }) && '    loading',
			onOf({ props, key: 'disabled' }) && '    disabled',
			onOf({ props, key: 'inline' }) && '    className="flex flex-wrap gap-x-4"',
			'  />',
			');',
		),
};

export default demo;
