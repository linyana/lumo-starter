import { Search } from 'lucide-react';
import { useState } from 'react';
import { Input, type InputVariant } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { lines, offOf, onOf } from '../../util';

const Specimen = ({ props }: { props: DemoProps }) => {
	const [value, setValue] = useState('Rik Li');
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Input
			variant={(props.variant as InputVariant | undefined) ?? 'outline'}
			icon={on('icon') ? <Search /> : undefined}
			type={on('password') ? 'password' : 'text'}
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
		variant: {
			kind: 'choice',
			options: ['outline', 'filled', 'soft', 'ghost', 'underline'],
			hint: 'outline is the framed field; filled tints it; soft is a muted fill with a hover edge; ghost drops the frame; underline keeps only the bottom rule',
		},
		clearable: { label: 'clearable', hint: 'a clear button, once there is text' },
		icon: { label: 'icon', hint: 'a leading icon, decorative and outside the field value' },
		password: { label: 'password', hint: 'a masked password field with an eye toggle' },
		invalid: { label: 'invalid', hint: 'aria-invalid: the edge turns destructive' },
		loading: { label: 'loading', hint: 'a spinner in the clear slot; the value holds' },
		disabled: { label: 'disabled', hint: 'half opacity, out of the tab order' },
		readOnly: { label: 'readOnly', hint: 'tinted, focusable, not editable' },
	},
	props: { variant: 'outline', clearable: true },
	Stage,
	usage: (props) =>
		lines(
			"const [name, setName] = useState('Rik Li');",
			'',
			'return (',
			'  <Input',
			typeof props.variant === 'string' &&
				props.variant !== 'outline' &&
				`    variant=${JSON.stringify(props.variant)}`,
			onOf({ props, key: 'icon' }) && '    icon={<Search />}',
			onOf({ props, key: 'password' }) && '    type="password"',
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
