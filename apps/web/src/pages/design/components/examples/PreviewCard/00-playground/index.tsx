import { Button, PreviewCard } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { choices } from '../../choice';
import { lines } from '../../util';

const sides = ['bottom', 'top', 'left', 'right'] as const;

const sideOf = (props: DemoProps) => sides.find((side) => side === props.side) ?? 'bottom';

const Card = () => (
	<div className="w-56 space-y-1">
		<p className="text-sm font-medium">Ada Chen</p>
		<p className="text-xs text-muted-foreground">ada@lumo.dev · Admin</p>
		<p className="text-xs text-muted-foreground">Joined March, 12 sessions this week.</p>
	</div>
);

const Stage = ({ props }: { props: DemoProps }) => (
	<PreviewCard content={<Card />} side={sideOf(props)} arrow>
		<Button variant="link">@ada</Button>
	</PreviewCard>
);

const demo: Demo = {
	overview: 'compact',
	controls: {
		side: choices(sides, 'where the card hangs from the name'),
	},
	props: { side: 'bottom' },
	Stage,
	usage: (props) =>
		lines(
			'return (',
			'  <PreviewCard',
			sideOf(props) !== 'bottom' && `    side="${sideOf(props)}"`,
			'    arrow',
			'    content={',
			'      <div>',
			'        <p>Ada Chen</p>',
			'        <p>Workspace admin</p>',
			'      </div>',
			'    }',
			'  >',
			'    <Button variant="link">@ada</Button>',
			'  </PreviewCard>',
			');',
		),
};

export default demo;
