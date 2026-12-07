import { Fieldset } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf, textOf } from './util';

const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Fieldset legend={textOf({ props, own: 'Billing' })}>
			{on('body') && (
				<p className="text-sm text-muted-foreground">
					Everything a legend names is grouped with it, and reads as one decision.
				</p>
			)}
		</Fieldset>
	);
};

const demo: Demo = {
	overview: 'tall',
	controls: {
		body: { label: 'body', hint: 'a legend over nothing is a heading with no group to name' },
	},
	hidden: [],
	props: { body: true },
	text: { title: 'Legend', placeholder: 'Billing' },
	Stage,
	usage: (props) => {
		const legend = JSON.stringify(textOf({ props, own: 'Billing' }));
		if (!onOf({ props, key: 'body' }))
			return `return <Fieldset legend={${legend}} children={null} />;`;

		return lines(
			'return (',
			`  <Fieldset legend={${legend}}>`,
			'    <p>Everything a legend names is grouped with it, and reads as one decision.</p>',
			'  </Fieldset>',
			');',
		);
	},
};

export default demo;
