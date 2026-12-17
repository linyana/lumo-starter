import { Download } from 'lucide-react';
import { Button, Tooltip } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { choices } from '../../choice';
import { lines, onOf, textOf } from '../../util';

const sides = ['top', 'bottom', 'left', 'right'] as const;

const sideOf = (props: DemoProps) => sides.find((side) => side === props.side) ?? 'top';

const Stage = ({ props }: { props: DemoProps }) => (
	<Tooltip
		side={sideOf(props)}
		arrow={onOf({ props, key: 'arrow' })}
		delay={onOf({ props, key: 'slow' }) ? 600 : 100}
		disabled={onOf({ props, key: 'disabled' })}
		content={textOf({ props, own: 'Download a CSV of everyone' })}
	>
		<Button variant="outline" icon={<Download />}>
			Export
		</Button>
	</Tooltip>
);

const demo: Demo = {
	overview: 'compact',
	controls: {
		side: choices(sides, 'top unless something is in the way'),
		arrow: { hint: 'the tip points at the button it explains' },
		slow: { label: 'slow', hint: '600ms: the tip does not chase the pointer' },
		disabled: { label: 'disabled', hint: 'off on touch, where a hover never happens' },
	},
	props: { side: 'top', arrow: true },
	text: { title: 'Content', placeholder: 'Download a CSV of everyone' },
	Stage,
	usage: (props) =>
		lines(
			'return (',
			'  <Tooltip',
			`    content={${JSON.stringify(textOf({ props, own: 'Download a CSV of everyone' }))}}`,
			sideOf(props) !== 'top' && `    side="${sideOf(props)}"`,
			onOf({ props, key: 'arrow' }) && '    arrow',
			onOf({ props, key: 'slow' }) && '    delay={600}',
			onOf({ props, key: 'disabled' }) && '    disabled',
			'  >',
			'    <Button variant="outline" icon={<Download />}>Export</Button>',
			'  </Tooltip>',
			');',
		),
};

export default demo;
