import { useState } from 'react';
import { Button, Input, Switch, Transition } from '@/components';
import type { Demo } from '../registry';
import { lines } from './util';

const Specimen = () => {
	const [open, setOpen] = useState(true);

	return (
		<>
			<Transition>
				<div className="space-y-3 rounded-lg border border-border-soft bg-card p-4">
					<p className="text-sm font-medium">Advanced settings</p>
					{open && (
						<>
							<p className="text-sm text-muted-foreground">
								The box below collapses to nothing and comes back at its own height — no fixed
								number, no jump.
							</p>
							<Switch label="Require two-factor authentication" />
							<Input placeholder="https://example.com/hooks/lumo" clearable />
						</>
					)}
				</div>
			</Transition>
			<Button variant="outline" size="sm" onClick={() => setOpen((value) => !value)}>
				{open ? 'Collapse' : 'Expand'}
			</Button>
		</>
	);
};

const Stage = () => (
	<div className="w-full max-w-sm space-y-3">
		<Specimen />
	</div>
);

// Transition is the box around content that comes and goes: its demo is a card of controls whose
// height changes while the spring carries the edge to it.
const demo: Demo = {
	overview: 'tall',
	controls: {},
	hidden: [],
	props: {},
	Stage,
	usage: () =>
		lines(
			'const [open, setOpen] = useState(true);',
			'',
			'<Transition>',
			'  {open && <Input placeholder="https://example.com/hooks/lumo" />}',
			'</Transition>',
		),
};

export default demo;
