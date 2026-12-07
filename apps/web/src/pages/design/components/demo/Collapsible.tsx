import { Collapsible, Input } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, onOf, textOf } from './util';

const Specimen = ({ props }: { props: DemoProps }) => (
	<Collapsible
		title={textOf({ props, own: 'Advanced' })}
		disabled={onOf({ props, key: 'disabled' })}
		className="w-full text-sm font-medium"
	>
		<div className="space-y-2 pt-2">
			<p className="text-sm text-muted-foreground">
				Nested content collapses to nothing and back, without a card of its own.
			</p>
			<Input placeholder="https://example.com/hooks/lumo" clearable />
		</div>
	</Collapsible>
);

const Stage = ({ props }: { props: DemoProps }) => (
	<div className="w-full max-w-sm">
		<Specimen props={props} />
	</div>
);

const demo: Demo = {
	overview: 'compact',
	controls: {
		disabled: { hint: 'a trigger that says nothing can open yet' },
	},
	hidden: [],
	props: {},
	text: { title: 'Title', placeholder: 'Advanced' },
	Stage,
	usage: (props) =>
		lines(
			'return (',
			'  <Collapsible',
			`    title={${JSON.stringify(textOf({ props, own: 'Advanced' }))}}`,
			onOf({ props, key: 'disabled' }) && '    disabled',
			'  >',
			'    <Input placeholder="https://example.com/hooks/lumo" clearable />',
			'  </Collapsible>',
			');',
		),
};

export default demo;
