import { useMemo, useState } from 'react';
import { Select } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf } from './util';

type Size = 'sm' | 'md' | 'lg';

const roles = [
	{ value: 'owner', label: 'Owner' },
	{ value: 'admin', label: 'Admin' },
	{ value: 'member', label: 'Member' },
	{ value: 'billing', label: 'Billing only', disabled: true },
];

const Specimen = ({ props }: { props: DemoProps }) => {
	const [value, setValue] = useState<string | null>('member');
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);
	const options = useMemo(() => (props.list === 'empty' ? [] : roles), [props.list]);

	return (
		<Select<string>
			options={options}
			value={options.length === 0 ? null : value}
			onChange={setValue}
			size={(props.size as Size) ?? 'md'}
			ariaLabel="Role"
			placeholder="Pick a role"
			clearable={on('clearable')}
			invalid={on('invalid')}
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
	overview: 'regular',
	controls: {
		list: choices(['roles', 'empty'], 'empty says the list has nothing, not that it is broken'),
		size: choices(['sm', 'md', 'lg'], 'the trigger and the popup share the ladder'),
		clearable: { label: 'clearable', hint: 'a clear button once something is chosen' },
		invalid: { label: 'invalid', hint: 'the trigger edge turns destructive' },
		loading: { label: 'loading', hint: 'the chevron gives way to a spinner' },
		disabled: { label: 'disabled', hint: 'nothing opens; the value stays readable' },
	},
	hidden: [],
	props: { list: 'roles', size: 'md', clearable: true },
	Stage,
	usage: (props) => {
		const hasRoles = props.list !== 'empty';

		return lines(
			hasRoles && 'const roles = [',
			hasRoles && "  { value: 'owner', label: 'Owner' },",
			hasRoles && "  { value: 'admin', label: 'Admin' },",
			hasRoles && "  { value: 'member', label: 'Member' },",
			hasRoles && "  { value: 'billing', label: 'Billing only', disabled: true },",
			hasRoles && '];',
			hasRoles && "const [role, setRole] = useState<string | null>('member');",
			hasRoles && '',
			'return (',
			'  <Select<string>',
			`    options={${hasRoles ? 'roles' : '[]'}}`,
			hasRoles && '    value={role}',
			hasRoles && '    onChange={setRole}',
			props.size !== undefined && props.size !== 'md' && `    size=${JSON.stringify(props.size)}`,
			'    ariaLabel="Role"',
			'    placeholder="Pick a role"',
			onOf({ props, key: 'clearable' }) && '    clearable',
			onOf({ props, key: 'invalid' }) && '    invalid',
			onOf({ props, key: 'loading' }) && '    loading',
			onOf({ props, key: 'disabled' }) && '    disabled',
			'  />',
			');',
		);
	},
};

export default demo;
