import { Button } from '@/components';
import { Popover } from '@/components/ui/overlay/popover';
import { Switch } from '@/components/ui/form/switch';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf } from './util';

type Side = 'bottom' | 'top' | 'left' | 'right';

// The real popover, opened by the press a page writes: the wrapper attaches its popup to the
// trigger, so nothing sits on the page until somebody presses the button.
const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Popover
			key={String(props.side)}
			side={(props.side as Side) ?? 'bottom'}
			align="start"
			arrow={!on('arrowless')}
			trigger={<Button variant="outline">Notifications</Button>}
		>
			<div className="w-64 space-y-3">
				<p className="text-sm font-medium">Notifications</p>
				<Switch label="Mentions" defaultValue />
				<Switch label="Weekly digest" />
				<Switch label="Quiet hours" />
				{on('footer') && (
					<p className="border-t border-border-soft pt-2 text-xs text-muted-foreground">
						Saved as you change them.
					</p>
				)}
			</div>
		</Popover>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		side: choices(['bottom', 'top', 'left', 'right'], 'where the popup hangs from its trigger'),
		arrowless: { label: 'arrow', hint: 'the popup points back at the button it came from' },
		footer: { label: 'footer', hint: 'the line under the switches, above the edge' },
	},
	hidden: [],
	props: { side: 'bottom', footer: true },
	Stage,
	usage: (props) =>
		lines(
			`<Popover`,
			`  trigger={<Button icon={<Sliders />}>Notifications</Button>}`,
			`  side=${JSON.stringify(props.side)}`,
			`  align="start"`,
			onOf({ props, key: 'arrowless' }) && `  arrow={false}`,
			`>`,
			`  <Switch label="Mentions" defaultValue />`,
			`  <Switch label="Weekly digest" />`,
			`  <Switch label="Quiet hours" />`,
			onOf({ props, key: 'footer' }) &&
				`  <p className="border-t border-border-soft pt-2 text-xs">Saved as you change them.</p>`,
			`</Popover>`,
		),
};

export default demo;
