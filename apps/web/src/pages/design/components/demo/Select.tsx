import { useState } from 'react';
import { Select, type MultipleSelectProps } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, onOf } from './util';

type Size = 'sm' | 'md' | 'lg';
type Shared = Pick<
	MultipleSelectProps<string>,
	'options' | 'size' | 'clearable' | 'invalid' | 'loading' | 'disabled'
>;
type Limits = Pick<
	MultipleSelectProps<string>,
	'maxTagCount' | 'maxTagPlaceholder' | 'maxCount' | 'empty'
>;

const roles = [
	{ value: 'owner', label: 'Owner' },
	{ value: 'admin', label: 'Admin' },
	{ value: 'member', label: 'Member' },
	{ value: 'billing', label: 'Billing only', disabled: true },
];

const sizes = ['sm', 'md', 'lg'] as const;
const limits = ['all', '2'] as const;
const noMatch = 'No roles found.';

const roleCode = [
	'const roles = [',
	"  { value: 'owner', label: 'Owner' },",
	"  { value: 'admin', label: 'Admin' },",
	"  { value: 'member', label: 'Member' },",
	"  { value: 'billing', label: 'Billing only', disabled: true },",
	'];',
];

const sizeOf = (props: DemoProps): Size => sizes.find((size) => size === props.size) ?? 'md';

const optionsOf = (props: DemoProps) => (props.list === 'empty' ? [] : roles);

const isMultiple = (props: DemoProps): boolean => onOf({ props, key: 'multiple' });

const isSearchable = (props: DemoProps): boolean => onOf({ props, key: 'searchable' });

const tagLimitOf = (props: DemoProps): number | undefined =>
	props.maxTagCount === '2' ? 2 : undefined;

const countLimitOf = (props: DemoProps): number | undefined =>
	props.maxCount === '2' ? 2 : undefined;

const emptyOf = (props: DemoProps): string =>
	typeof props.empty === 'string' && props.empty.trim() !== '' ? props.empty : noMatch;

const sharedOf = (props: DemoProps): Shared => ({
	options: optionsOf(props),
	size: sizeOf(props),
	clearable: onOf({ props, key: 'clearable' }),
	invalid: onOf({ props, key: 'invalid' }),
	loading: onOf({ props, key: 'loading' }),
	disabled: onOf({ props, key: 'disabled' }),
});

const limitsOf = (props: DemoProps): Limits => {
	const tagLimit = tagLimitOf(props);

	return {
		empty: emptyOf(props),
		maxTagCount: tagLimit,
		maxTagPlaceholder: tagLimit === undefined ? undefined : (omitted) => `${omitted.length} more`,
		maxCount: countLimitOf(props),
	};
};

const Specimen = ({ props }: { props: DemoProps }) => {
	const [role, setRole] = useState<string | null>('member');
	const [assigned, setAssigned] = useState<string[]>(['owner', 'admin', 'member']);
	const shared = sharedOf(props);
	const empty = shared.options.length === 0;

	if (isMultiple(props)) {
		return (
			<Select<string>
				multiple
				value={empty ? [] : assigned}
				onChange={setAssigned}
				ariaLabel="Roles"
				placeholder="Assign roles"
				searchable={isSearchable(props)}
				{...limitsOf(props)}
				{...shared}
			/>
		);
	}

	return (
		<Select<string>
			value={empty ? null : role}
			onChange={setRole}
			ariaLabel="Role"
			placeholder="Pick a role"
			empty={emptyOf(props)}
			searchable={isSearchable(props)}
			{...shared}
		/>
	);
};

const Stage = ({ props }: { props: DemoProps }) => (
	<div className="w-full max-w-sm">
		<Specimen props={props} />
	</div>
);

const singleCode = (props: DemoProps): string => {
	const hasRoles = props.list !== 'empty';

	return lines(
		hasRoles && roleCode.join('\n'),
		hasRoles && "const [role, setRole] = useState<string | null>('member');",
		hasRoles && '',
		'return (',
		'  <Select<string>',
		`    options={${hasRoles ? 'roles' : '[]'}}`,
		hasRoles && '    value={role}',
		hasRoles && '    onChange={setRole}',
		sizeOf(props) !== 'md' && `    size=${JSON.stringify(sizeOf(props))}`,
		'    ariaLabel="Role"',
		'    placeholder="Pick a role"',
		`    empty=${JSON.stringify(emptyOf(props))}`,
		!isSearchable(props) && '    searchable={false}',
		onOf({ props, key: 'clearable' }) && '    clearable',
		onOf({ props, key: 'invalid' }) && '    invalid',
		onOf({ props, key: 'loading' }) && '    loading',
		onOf({ props, key: 'disabled' }) && '    disabled',
		'  />',
		');',
	);
};

const multipleCode = (props: DemoProps): string => {
	const hasRoles = props.list !== 'empty';
	const tagLimit = tagLimitOf(props);
	const countLimit = countLimitOf(props);

	return lines(
		hasRoles && roleCode.join('\n'),
		hasRoles && "const [assigned, setAssigned] = useState(['owner', 'admin', 'member']);",
		hasRoles && '',
		'return (',
		'  <Select<string>',
		'    multiple',
		`    options={${hasRoles ? 'roles' : '[]'}}`,
		hasRoles && '    value={assigned}',
		hasRoles && '    onChange={setAssigned}',
		sizeOf(props) !== 'md' && `    size=${JSON.stringify(sizeOf(props))}`,
		'    ariaLabel="Roles"',
		'    placeholder="Assign roles"',
		`    empty=${JSON.stringify(emptyOf(props))}`,
		!isSearchable(props) && '    searchable={false}',
		tagLimit !== undefined && `    maxTagCount={${tagLimit}}`,
		tagLimit !== undefined && '    maxTagPlaceholder={(omitted) => `${omitted.length} more`}',
		countLimit !== undefined && `    maxCount={${countLimit}}`,
		onOf({ props, key: 'clearable' }) && '    clearable',
		onOf({ props, key: 'invalid' }) && '    invalid',
		onOf({ props, key: 'loading' }) && '    loading',
		onOf({ props, key: 'disabled' }) && '    disabled',
		'  />',
		');',
	);
};

const demo: Demo = {
	overview: 'regular',
	controls: {
		multiple: { label: 'multiple', hint: 'one role as the answer, or the set a member holds' },
		searchable: {
			label: 'searchable',
			hint: 'typing filters the list; off keeps the field a menu',
		},
		list: choices(['roles', 'empty'], 'empty says the list has nothing, not that it is broken'),
		size: choices(sizes, 'the field and the popup share the ladder'),
		maxTagCount: {
			...choices(limits, 'every tag, or fold past the second into +N'),
			when: isMultiple,
		},
		maxCount: {
			...choices(['any', '2'], 'stop at two, disabling what is left to pick'),
			when: isMultiple,
		},
		empty: {
			kind: 'text',
			hint: 'the words the popup shows when nothing is left to pick',
		},
		clearable: { label: 'clearable', hint: 'a clear button once something is chosen' },
		invalid: { label: 'invalid', hint: 'the field edge turns destructive' },
		loading: { label: 'loading', hint: 'the chevron gives way to a spinner' },
		disabled: { label: 'disabled', hint: 'nothing opens; the value stays readable' },
	},
	hidden: [],
	props: {
		multiple: false,
		searchable: true,
		list: 'roles',
		size: 'md',
		maxTagCount: '2',
		maxCount: 'any',
		empty: noMatch,
		clearable: true,
	},
	Stage,
	usage: (props) => (isMultiple(props) ? multipleCode(props) : singleCode(props)),
};

export default demo;
