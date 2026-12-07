import { Card } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf, textOf } from './util';

const Specimen = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Card
			size={props.size as 'md'}
			surface={props.surface as 'gray'}
			hoverable={on('hoverable')}
			title={textOf({ props, own: 'Billing' })}
			description={on('description') ? 'Invoices, seats and plan.' : undefined}
			action={
				on('action') ? <span className="text-xs text-muted-foreground">5 members</span> : undefined
			}
			footer={
				on('footer') ? (
					<p className="w-full text-xs text-muted-foreground">Updated just now</p>
				) : undefined
			}
		>
			One box for a heading, the thing itself, and the meta under it.
		</Card>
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
		surface: choices(['gray', 'white'], 'white when the card sits on a white panel'),
		size: choices(['sm', 'md'], 'sm tightens the gaps for a column of cards'),
		hoverable: { label: 'hoverable', hint: 'the edge deepens under the pointer' },
		description: { label: 'description', hint: 'one line of why, under the title' },
		action: { label: 'action', hint: 'a slot in the corner of the header' },
		footer: { label: 'footer', hint: 'the meta under the body' },
	},
	hidden: [],
	props: { surface: 'gray', size: 'md', description: true, action: true, footer: true },
	text: { title: 'Title', placeholder: 'Billing' },
	Stage,
	usage: (props) =>
		lines(
			'return (',
			'  <Card',
			props.size !== undefined && props.size !== 'md' && `    size=${JSON.stringify(props.size)}`,
			props.surface !== undefined &&
				props.surface !== 'gray' &&
				`    surface=${JSON.stringify(props.surface)}`,
			`    title={${JSON.stringify(textOf({ props, own: 'Billing' }))}}`,
			onOf({ props, key: 'description' }) && '    description="Invoices, seats and plan."',
			onOf({ props, key: 'hoverable' }) && '    hoverable',
			onOf({ props, key: 'action' }) && '    action={<span>5 members</span>}',
			onOf({ props, key: 'footer' }) && '    footer={<p>Updated just now</p>}',
			'  >',
			'    Invoices are available at the end of each month.',
			'  </Card>',
			');',
		),
};

export default demo;
