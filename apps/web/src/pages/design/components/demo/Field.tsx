import { useEffect } from 'react';
import { Field, Form, Input, useForm } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, onOf, textOf } from './util';

const emailError = 'That address is already in use.';

const Specimen = ({ props }: { props: DemoProps }) => {
	const form = useForm();
	const { setErrors } = form;
	const on = (key: string) => onOf({ props, key });
	const error = on('error');

	useEffect(() => {
		setErrors(error ? { email: emailError } : {});
	}, [error, setErrors]);

	return (
		<Form form={form}>
			<Field
				name="email"
				label={textOf({ props, own: 'Work email' })}
				required={on('required')}
				description={on('description') ? 'We only use this to sign you in.' : undefined}
				error={error ? emailError : undefined}
				disabled={on('disabled')}
			>
				<Input type="email" placeholder="name@company.com" required={on('required')} />
			</Field>
		</Form>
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
		const required = onOf({ props, key: 'required' });

		const indent = error ? '    ' : '  ';
		const field = lines(
			'<Field',
			error && '  name="email"',
			`  label={${JSON.stringify(textOf({ props, own: 'Work email' }))}}`,
			required && '  required',
			onOf({ props, key: 'description' }) && '  description="We only use this to sign you in."',
			error && `  error={${JSON.stringify(emailError)}}`,
			onOf({ props, key: 'disabled' }) && '  disabled',
			'>',
			`  <Input type="email" placeholder="name@company.com"${required ? ' required' : ''} />`,
			'</Field>',
		);

		return lines(
			error && 'const form = useForm();',
			error && 'const { setErrors } = form;',
			error && '',
			error && 'useEffect(() => {',
			error && `  setErrors({ email: ${JSON.stringify(emailError)} });`,
			error && '}, [setErrors]);',
			error && '',
			'return (',
			error && '  <Form form={form}>',
			...field.split('\n').map((line) => `${indent}${line}`),
			error && '  </Form>',
			');',
		);
	},
};

export default demo;
