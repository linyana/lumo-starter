import { useState } from 'react';
import { Steps } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf } from './util';

const steps = [
	{ title: 'Workspace', description: 'Name and region.' },
	{ title: 'Members', description: 'Who gets in first.' },
	{ title: 'Billing', description: 'A card, or a trial.' },
];

const Stage = ({ props }: { props: DemoProps }) => {
	const [step, setStep] = useState(1);
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);
	const vertical = on('vertical');

	return (
		<div className={vertical ? 'max-w-xs' : 'w-full max-w-md'}>
			<div onClick={() => setStep((current) => (current % steps.length) + 1)} role="presentation">
				<Steps
					items={on('description') ? steps : steps.map(({ title }) => ({ title }))}
					current={step}
					orientation={vertical ? 'vertical' : 'horizontal'}
					variant={on('dot') ? 'dot' : 'numbered'}
					size={(props.size as 'md') ?? 'md'}
				/>
			</div>
		</div>
	);
};

const demo: Demo = {
	overview: 'tall',
	controls: {
		size: choices(['md', 'sm'], 'md is the indicator and its type; sm tightens both'),
		dot: { label: 'dot', hint: 'a bare mark: the order without the count' },
		description: {
			label: 'description',
			hint: 'a line under each title, saying what the step asks',
		},
		vertical: { label: 'vertical', hint: 'a rail beside a long form' },
	},
	hidden: [],
	props: { size: 'md', description: true },
	Stage,
	usage: (props) =>
		lines(
			'const steps = [',
			`  { title: 'Workspace', description: 'Name and region.' },`,
			`  { title: 'Members', description: 'Who gets in first.' },`,
			`  { title: 'Billing', description: 'A card, or a trial.' },`,
			'];',
			'',
			'const [step, setStep] = useState(1);',
			'',
			`<Steps`,
			onOf({ props, key: 'description' })
				? `  items={steps}`
				: `  items={steps.map(({ title }) => ({ title }))}`,
			`  current={step}`,
			`  size=${JSON.stringify(props.size)}`,
			onOf({ props, key: 'dot' }) && `  variant="dot"`,
			onOf({ props, key: 'vertical' }) && `  orientation="vertical"`,
			`/>`,
		),
};

export default demo;
