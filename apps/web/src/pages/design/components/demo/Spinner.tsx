import { Spinner } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf, textOf } from './util';

const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<div className="flex flex-col items-center gap-4">
			<Spinner
				size={on('large') ? '2.5em' : undefined}
				label={on('label') ? textOf({ props, own: 'Saving' }) : null}
				caption={on('caption') ? 'Still working — the network is slow.' : undefined}
				captionDelay={on('quickCaption') ? 600 : 5000}
			/>
			{on('row') && (
				<div className="flex items-center gap-6 text-muted-foreground">
					<Spinner size="1em" label={null} />
					<Spinner size="1.5em" label={null} />
					<Spinner size="2em" label={null} />
				</div>
			)}
		</div>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		large: { label: 'large', hint: 'a size, in em: the ring follows the type around it' },
		label: { label: 'label', hint: 'a status for screen readers; nothing new on screen' },
		caption: { label: 'caption', hint: 'words after a wait, when “loading” stops being enough' },
		quickCaption: { label: 'caption at 0.6s', hint: 'the delay cut short, to see the caption' },
		row: { label: 'a size row', hint: '1em, 1.5em, 2em' },
	},
	hidden: [],
	props: { label: true },
	text: { title: 'Label', placeholder: 'Saving' },
	Stage,
	usage: (props) =>
		lines(
			`<Spinner`,
			onOf({ props, key: 'large' }) && `  size="2.5em"`,
			onOf({ props, key: 'label' })
				? `  label=${JSON.stringify(textOf({ props, own: 'Saving' }))}`
				: `  label={null}`,
			onOf({ props, key: 'caption' }) && `  caption="Still working — the network is slow."`,
			onOf({ props, key: 'caption' }) &&
				`  captionDelay={${onOf({ props, key: 'quickCaption' }) ? 600 : 5000}}`,
			`/>`,
		),
};

export default demo;
