import { Download } from 'lucide-react';
import { Button } from '@/components';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf, propOf, textOf } from './util';

type Side = 'top' | 'bottom' | 'left' | 'right';

// The real tooltip on the button it explains: hover or focus, and the tip arrives after its delay.
const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Tooltip
			side={(props.side as Side) ?? 'top'}
			arrow={!on('arrowless')}
			delay={propOf({ props, key: 'slow', on: 600, absent: 100 })}
			disabled={on('disabled')}
			content={textOf({ props, own: 'Download a CSV of everyone' })}
		>
			<Button variant="outline" icon={<Download />}>
				Export
			</Button>
		</Tooltip>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		side: choices(['top', 'bottom', 'left', 'right'], 'top unless something is in the way'),
		arrowless: { label: 'arrow', hint: 'the tip points at the button it explains' },
		slow: { label: 'slow', hint: '600ms: the tip does not chase the pointer' },
		disabled: { label: 'disabled', hint: 'off on touch, where a hover never happens' },
	},
	hidden: [],
	props: { side: 'top' },
	text: { title: 'Content', placeholder: 'Download a CSV of everyone' },
	Stage,
	usage: (props) =>
		lines(
			`<Tooltip`,
			`  content=${JSON.stringify(textOf({ props, own: 'Download a CSV of everyone' }))}`,
			`  side=${JSON.stringify(props.side)}`,
			onOf({ props, key: 'arrowless' }) && `  arrow={false}`,
			onOf({ props, key: 'slow' }) && `  delay={600}`,
			onOf({ props, key: 'disabled' }) && `  disabled`,
			`>`,
			`  <Button variant="outline" icon={<Download />}>Export</Button>`,
			`</Tooltip>`,
		),
};

export default demo;
