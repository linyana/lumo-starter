import { useState } from 'react';
import { Button, Popover, Switch } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { choices } from '../../choice';
import { lines, onOf } from '../../util';

const sides = ['bottom', 'top', 'left', 'right'] as const;

const sideOf = (props: DemoProps) => sides.find((side) => side === props.side) ?? 'bottom';

const Stage = ({ props }: { props: DemoProps }) => {
	const [mentions, setMentions] = useState(true);
	const [weeklyDigest, setWeeklyDigest] = useState(false);
	const [quietHours, setQuietHours] = useState(false);

	return (
		<Popover
			key={sideOf(props)}
			side={sideOf(props)}
			arrow={onOf({ props, key: 'arrow' })}
			trigger={<Button variant="outline">Notifications</Button>}
		>
			<div className="w-64 space-y-3">
				<p className="text-sm font-medium">Notifications</p>
				<Switch label="Mentions" value={mentions} onChange={setMentions} />
				<Switch label="Weekly digest" value={weeklyDigest} onChange={setWeeklyDigest} />
				<Switch label="Quiet hours" value={quietHours} onChange={setQuietHours} />
				{onOf({ props, key: 'footer' }) && (
					<p className="border-t border-border-soft pt-2 text-xs text-muted-foreground">
						Changes apply immediately.
					</p>
				)}
			</div>
		</Popover>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		side: choices(sides, 'where the popup hangs from its trigger'),
		arrow: { hint: 'the popup points back at the button it came from' },
		footer: { hint: 'the line under the switches, above the edge' },
	},
	props: { side: 'bottom', arrow: true, footer: true },
	Stage,
	usage: (props) =>
		lines(
			'const [mentions, setMentions] = useState(true);',
			'',
			'return (',
			'  <Popover',
			'    trigger={<Button variant="outline">Notifications</Button>}',
			sideOf(props) !== 'bottom' && `    side="${sideOf(props)}"`,
			!onOf({ props, key: 'arrow' }) && '    arrow={false}',
			'  >',
			'    <Switch label="Mentions" value={mentions} onChange={setMentions} />',
			onOf({ props, key: 'footer' }) && '    <p>Changes apply immediately.</p>',
			'  </Popover>',
			');',
		),
};

export default demo;
