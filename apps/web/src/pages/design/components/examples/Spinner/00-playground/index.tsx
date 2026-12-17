import { Spinner } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { lines, offOf, onOf, textOf } from '../../util';

const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<div className="flex flex-col items-center gap-4">
			<Spinner
				label={on('label') ? textOf({ props, own: 'Saving' }) : null}
				caption={on('caption') ? 'Still working — the network is slow.' : undefined}
				captionDelay={on('quickCaption') ? 600 : 5000}
			/>
		</div>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		label: { label: 'label', hint: 'a status for screen readers; nothing new on screen' },
		caption: { label: 'caption', hint: 'words after a wait, when “loading” stops being enough' },
		quickCaption: { label: 'caption at 0.6s', hint: 'the delay cut short, to see the caption' },
	},
	props: { label: true },
	text: { title: 'Label', placeholder: 'Saving' },
	Stage,
	usage: (props) => {
		const caption = onOf({ props, key: 'caption' });
		const label = onOf({ props, key: 'label' }) ? textOf({ props, own: 'Saving' }) : null;
		const attributes = [
			label !== 'Loading' && `label={${JSON.stringify(label)}}`,
			caption && 'caption="Still working — the network is slow."',
			caption && onOf({ props, key: 'quickCaption' }) && 'captionDelay={600}',
		].filter(Boolean);
		const spinner = ['<Spinner', ...attributes, '/>'].join(' ');

		return lines('return (', `  ${spinner}`, ');');
	},
};

export default demo;
