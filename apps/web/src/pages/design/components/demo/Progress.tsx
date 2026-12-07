import { useEffect, useState } from 'react';
import { Button, Progress } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, onOf, textOf } from './util';

const labelOf = (props: DemoProps) =>
	onOf({ props, key: 'label' }) ? textOf({ props, own: 'Uploading' }) : undefined;

const Specimen = ({ props }: { props: DemoProps }) => {
	const [value, setValue] = useState(40);
	const indeterminate = onOf({ props, key: 'indeterminate' });
	const running = !indeterminate && onOf({ props, key: 'running' });

	useEffect(() => {
		if (!running) return;
		const timer = setInterval(() => setValue((current) => (current >= 100 ? 0 : current + 4)), 160);
		return () => clearInterval(timer);
	}, [running]);

	return (
		<>
			<Progress value={indeterminate ? null : running ? value : 40} label={labelOf(props)} />
			{running && (
				<div className="flex items-center gap-2">
					<Button variant="ghost" size="sm" onClick={() => setValue(0)}>
						Restart
					</Button>
					<span className="text-xs text-muted-foreground">Running…</span>
				</div>
			)}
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
	usage: (props) => {
		const label = labelOf(props);
		const labelProp = label === undefined ? '' : ` label={${JSON.stringify(label)}}`;
		if (onOf({ props, key: 'indeterminate' })) {
			return `return <Progress value={null}${labelProp} />;`;
		}

		if (!onOf({ props, key: 'running' })) {
			return `return <Progress value={40}${labelProp} />;`;
		}

		return lines(
			'const [value, setValue] = useState(40);',
			'',
			'useEffect(() => {',
			'  const timer = setInterval(',
			'    () => setValue((current) => (current >= 100 ? 0 : current + 4)),',
			'    160,',
			'  );',
			'  return () => clearInterval(timer);',
			'}, []);',
			'',
			'return (',
			'  <>',
			`    <Progress value={value}${labelProp} />`,
			'    <Button onClick={() => setValue(0)}>Restart</Button>',
			'  </>',
			');',
		);
	},
};

export default demo;
