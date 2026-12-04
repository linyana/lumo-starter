import { Field, Input } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf, textOf } from './util';

const Specimen = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Field
			label={textOf({ props, own: 'Work email' })}
			required={on('required')}
			description={on('description') ? 'We only use this to sign you in.' : undefined}
			error={on('error') ? 'That address is already in use.' : undefined}
			disabled={on('disabled')}
		>
			<Input placeholder="name@company.com" invalid={on('error')} />
		</Field>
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
		required: { label: 'required', hint: 'a mark after the label, and the control is required' },
		description: { label: 'description', hint: 'the hint line, and its hidden twin for readers' },
		error: { label: 'error', hint: 'the error line, announced as it appears' },
		disabled: { label: 'disabled', hint: 'the field and everything it labels' },
	},
	hidden: [],
	props: { description: true },
	text: { title: 'Label', placeholder: 'Work email' },
	Stage,
	usage: (props) => {
		const error = onOf({ props, key: 'error' });

		return lines(
			`<Field`,
			`  label=${JSON.stringify(textOf({ props, own: 'Work email' }))}`,
			onOf({ props, key: 'required' }) && `  required`,
			onOf({ props, key: 'description' }) && `  description="We only use this to sign you in."`,
			error && `  error="That address is already in use."`,
			onOf({ props, key: 'disabled' }) && `  disabled`,
			`>`,
			`  <Input placeholder="name@company.com"${error ? ' invalid' : ''} />`,
			`</Field>`,
		);
	},
};

export default demo;
