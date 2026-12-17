import { useState } from 'react';
import { Button, Steps } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { lines, offOf, onOf } from '../../util';

const steps = [
	{ title: 'Workspace', description: 'Name and region.' },
	{ title: 'Members', description: 'Who gets in first.' },
	{ title: 'Billing', description: 'A card, or a trial.' },
];

const Specimen = ({ props }: { props: DemoProps }) => {
	const [step, setStep] = useState(1);
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);
	const vertical = on('vertical');

	return (
		<>
			<Steps
				items={on('description') ? steps : steps.map(({ title }) => ({ title }))}
				current={step}
				orientation={vertical ? 'vertical' : 'horizontal'}
				variant={on('dot') ? 'dot' : 'numbered'}
			/>
			<Button
				type="button"
				variant="outline"
				size="sm"
				onClick={() => setStep((current) => (current + 1) % steps.length)}
			>
				{step === steps.length - 1 ? 'Start over' : 'Next step'}
			</Button>
		</>
	);
};

const Stage = ({ props }: { props: DemoProps }) => (
	<div
		className={
			onOf({ props, key: 'vertical' }) ? 'max-w-xs space-y-3' : 'w-full max-w-md space-y-3'
		}
	>
		<Specimen props={props} />
	</div>
);

const demo: Demo = {
	overview: 'tall',
	controls: {
		dot: { label: 'dot', hint: 'a bare mark: the order without the count' },
		description: {
			label: 'description',
			hint: 'a line under each title, saying what the step asks',
		},
		vertical: { label: 'vertical', hint: 'a rail beside a long form' },
	},
	props: { description: true },
	Stage,
	usage: (props) => {
		const describe = onOf({ props, key: 'description' });

		return lines(
			'const steps = [',
			...steps.map(
				({ title, description }) =>
					`  { title: ${JSON.stringify(title)}${describe ? `, description: ${JSON.stringify(description)}` : ''} },`,
			),
			'];',
			'',
			'const [step, setStep] = useState(1);',
			'',
			'return (',
			'  <>',
			'    <Steps',
			'      items={steps}',
			'      current={step}',
			onOf({ props, key: 'dot' }) && '      variant="dot"',
			onOf({ props, key: 'vertical' }) && '      orientation="vertical"',
			'    />',
			'    <Button onClick={() => setStep((current) => (current + 1) % steps.length)}>',
			"      {step === steps.length - 1 ? 'Start over' : 'Next step'}",
			'    </Button>',
			'  </>',
			');',
		);
	},
};

export default demo;
