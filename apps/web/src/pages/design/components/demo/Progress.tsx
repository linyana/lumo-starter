import { useEffect, useState } from 'react';
import { Button, Progress } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf, textOf } from './util';

const Specimen = ({ props }: { props: DemoProps }) => {
	const [value, setValue] = useState(40);
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	useEffect(() => {
		if (!on('running')) return;
		const timer = setInterval(() => setValue((current) => (current >= 100 ? 0 : current + 4)), 160);
		return () => clearInterval(timer);
	}, [on('running')]);

	return (
		<>
			<Progress
				value={on('indeterminate') ? null : value}
				label={on('label') ? textOf({ props, own: 'Uploading' }) : undefined}
			/>
			<div className="flex items-center gap-2">
				<Button variant="ghost" size="sm" onClick={() => setValue(0)}>
					Restart
				</Button>
				{on('running') && <span className="text-xs text-muted-foreground">Running…</span>}
			</div>
		</>
	);
};

const Stage = ({ props }: { props: DemoProps }) => (
	<div className="w-full max-w-sm space-y-3">
		<Specimen props={props} />
	</div>
);

const demo: Demo = {
	overview: 'regular',
	controls: {
		label: { label: 'label', hint: 'the line above reads “Uploading 40%”' },
		running: { label: 'animating', hint: 'the indicator springs to each new value' },
		indeterminate: {
			label: 'indeterminate',
			hint: 'a value of null: the work exists, the end does not',
		},
	},
	hidden: [],
	props: { label: true },
	text: { title: 'Label', placeholder: 'Uploading' },
	Stage,
	usage: (props) =>
		lines(
			'const uploaded = 40;',
			'',
			`<Progress`,
			`  value={${onOf({ props, key: 'indeterminate' }) ? 'null' : 'uploaded'}}`,
			onOf({ props, key: 'label' }) &&
				`  label=${JSON.stringify(textOf({ props, own: 'Uploading' }))}`,
			`/>`,
		),
};

export default demo;
