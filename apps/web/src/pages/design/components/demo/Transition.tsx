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
								These settings collapse and come back at their own height — no fixed number, no
								jump.
							</p>
							<Switch label="Require two-factor authentication" />
							<Input placeholder="https://example.com/hooks/lumo" clearable />
						</>
					)}
				</div>
			</Transition>
			<Button type="button" variant="outline" size="sm" onClick={() => setOpen((value) => !value)}>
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
			'return (',
			'  <>',
			'    <Transition>',
			'      <p>Advanced settings</p>',
			'      {open && (',
			'        <>',
			'          <Switch label="Require two-factor authentication" />',
			'          <Input placeholder="https://example.com/hooks/lumo" clearable />',
			'        </>',
			'      )}',
			'    </Transition>',
			'    <Button onClick={() => setOpen((value) => !value)}>',
			"      {open ? 'Collapse' : 'Expand'}",
			'    </Button>',
			'  </>',
			');',
		),
};

export default demo;
