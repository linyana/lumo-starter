import { Button } from '@/components';
import { HoverCard } from '@/components/ui/overlay/hover-card';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines } from './util';

const Card = () => (
	<div className="w-56 space-y-1">
		<p className="text-sm font-medium">Ada Chen</p>
		<p className="text-xs text-muted-foreground">ada@lumo.dev · Admin</p>
		<p className="text-xs text-muted-foreground">Joined March, 12 sessions this week.</p>
	</div>
);

// The real card on the name it explains: hover or focus the name, and the card arrives after the
// delay the wrapper sets.
const Stage = ({ props }: { props: DemoProps }) => (
	<HoverCard content={<Card />} side={(props.side as 'bottom') ?? 'bottom'} arrow>
		<Button variant="link">@ada</Button>
	</HoverCard>
);

const demo: Demo = {
	overview: 'compact',
	controls: {
		side: choices(['bottom', 'top', 'left', 'right'], 'where the card hangs from the name'),
	},
	hidden: [],
	props: { side: 'bottom' },
	Stage,
	usage: (props) =>
		lines(
			'const ada = {',
			`  name: 'Ada Chen',`,
			`  email: 'ada@lumo.dev',`,
			`  role: 'Admin',`,
			'  sessions: 12,',
			'};',
			'',
			'<HoverCard',
			'  content={<MemberCard member={ada} />}',
			`  side=${JSON.stringify(props.side)}`,
			'  arrow',
			'>',
			'  <Button variant="link">@ada</Button>',
			'</HoverCard>',
		),
};

export default demo;
