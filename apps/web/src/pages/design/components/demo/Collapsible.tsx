import { Input } from '@/components';
import { Collapsible } from '@/components/ui/display/collapsible';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf, textOf } from './util';

// The real collapsible: nothing inside until the reader opens it, which is how a page uses it.
const Specimen = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Collapsible
			title={textOf({ props, own: 'Advanced' })}
			disabled={on('disabled')}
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
};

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
			'<Collapsible',
			`  title=${JSON.stringify(textOf({ props, own: 'Advanced' }))}`,
			onOf({ props, key: 'disabled' }) && '  disabled',
			'>',
			'  <Input placeholder="https://example.com/hooks/lumo" />',
			'</Collapsible>',
		),
};

export default demo;
