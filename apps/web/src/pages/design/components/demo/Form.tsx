import { useState } from 'react';
import { Button, Form, Input } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf } from './util';

const Specimen = ({ props }: { props: DemoProps }) => {
	const [sent, setSent] = useState(0);
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Form
			className="rounded-lg border border-border-soft bg-card p-4"
			onSubmit={() => setSent((count) => count + 1)}
		>
			<p className="text-sm text-muted-foreground">
				{sent === 0
					? 'One submit path, shared by every control in the form.'
					: `Submitted ${sent} time(s).`}
			</p>
			{on('field') && (
				<label className="space-y-1.5">
					<span className="text-sm font-medium">Display name</span>
					<Input placeholder="Rik Li" clearable />
				</label>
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
	usage: (props) =>
		lines(
			'<Form onSubmit={save}>',
			onOf({ props, key: 'field' }) && '  <Input name="name" placeholder="Rik Li" />',
			'  <Button type="submit">Save</Button>',
			'</Form>',
		),
};

export default demo;
