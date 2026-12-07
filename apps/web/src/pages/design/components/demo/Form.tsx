import { useState } from 'react';
import { Button, Field, Form, Input } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, onOf } from './util';

const Specimen = ({ props }: { props: DemoProps }) => {
	const [submission, setSubmission] = useState({ count: 0, name: '' });
	const hasField = onOf({ props, key: 'field' });

	return (
		<Form<{ name?: string }>
			key={String(hasField)}
			className="rounded-lg border border-border-soft bg-card p-4"
			onSubmit={({ name }) =>
				setSubmission(({ count }) => ({ count: count + 1, name: name ?? '' }))
			}
		>
			<p role="status" className="text-sm text-muted-foreground">
				{submission.count === 0
					? 'One submit path, shared by every control in the form.'
					: `Submitted ${submission.count} time(s).`}
				{submission.name && ` Display name: ${submission.name}.`}
			</p>
			{hasField && (
				<Field name="name" label="Display name">
					<Input placeholder="Rik Li" clearable />
				</Field>
			)}
			<Button type="submit" className="self-start">
				Save
			</Button>
		</Form>
	);
};

const Stage = ({ props }: { props: DemoProps }) => (
	<div className="w-full max-w-sm">
		<Specimen props={props} />
	</div>
);

const demo: Demo = {
	overview: 'tall',
	controls: {
		field: { label: 'a field', hint: 'the stack the form lays its children out in' },
	},
	hidden: [],
	props: { field: true },
	Stage,
	usage: (props) => {
		const hasField = onOf({ props, key: 'field' });

		return lines(
			"const [submission, setSubmission] = useState({ count: 0, name: '' });",
			'',
			'return (',
			'  <Form<{ name?: string }>',
			'    onSubmit={({ name }) =>',
			"      setSubmission(({ count }) => ({ count: count + 1, name: name ?? '' }))",
			'    }',
			'  >',
			hasField && '    <Field name="name" label="Display name">',
			hasField && '      <Input placeholder="Rik Li" clearable />',
			hasField && '    </Field>',
			'    <Button type="submit">Save</Button>',
			'    <p role="status">',
			'      {submission.count > 0 && `Submitted ${submission.count} time(s).`}',
			hasField && '      {submission.name && ` Display name: ${submission.name}.`}',
			'    </p>',
			'  </Form>',
			');',
		);
	},
};

export default demo;
