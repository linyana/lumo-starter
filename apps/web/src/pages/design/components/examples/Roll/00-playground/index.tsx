import { useState } from 'react';
import { Button, Roll } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { choices } from '../../choice';
import { lines } from '../../util';

const STEPS = ['Draft', 'Saving…', 'Saved'] as const;

const Specimen = ({ props }: { props: DemoProps }) => {
	const [step, setStep] = useState(0);
	const label = STEPS[step] ?? 'Draft';
	const direction = props.direction === 'down' ? 'down' : 'up';

	return (
		<>
			<Roll
				value={label}
				direction={direction}
				className="rounded-md border border-border-soft bg-card px-3 py-2"
				contentClassName="text-sm font-medium"
			>
				{label}
			</Roll>
			<Button
				variant="outline"
				size="sm"
				onClick={() => setStep((value) => (value + 1) % STEPS.length)}
			>
				Next state
			</Button>
		</>
	);
};

const Stage = ({ props }: { props: DemoProps }) => (
	<div className="flex w-full max-w-sm flex-col items-center gap-3">
		<Specimen props={props} />
	</div>
);

const demo: Demo = {
	overview: 'compact',
	controls: {
		direction: choices(
			['up', 'down'],
			'up lifts the next content in from below, down drops it in from above',
		),
	},
	props: { direction: 'up' },
	Stage,
	usage: (props) => {
		const direction = props.direction === 'down' ? ' direction="down"' : '';

		return lines(
			'const [step, setStep] = useState(0);',
			'',
			'return (',
			'  <>',
			`    <Roll value={STEPS[step]}${direction}>`,
			'      {STEPS[step]}',
			'    </Roll>',
			'    <Button onClick={() => setStep((value) => (value + 1) % STEPS.length)}>',
			'      Next state',
			'    </Button>',
			'  </>',
			');',
		);
	},
};

export default demo;
