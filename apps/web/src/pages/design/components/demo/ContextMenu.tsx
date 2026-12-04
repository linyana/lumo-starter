import { Ellipsis } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components';
import { ContextMenu, type ContextMenuAnchor } from '@/components/ui/overlay/context-menu';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf } from './util';

// The real context menu, on the two things a page puts one on: a row anywhere in the box, and the
// row's own actions button, which opens it at that element.
const Specimen = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);
	const [anchor, setAnchor] = useState<ContextMenuAnchor>(null);

	return (
		<>
			<div
				onContextMenu={(event) => {
					event.preventDefault();
					setAnchor({ x: event.clientX, y: event.clientY });
				}}
				className="w-full rounded-md border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground"
			>
				Right-click anywhere in this box
			</div>
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label="Row actions"
				icon={<Ellipsis />}
				onClick={(event) => setAnchor(event.currentTarget)}
			/>
			<ContextMenu
				anchor={anchor}
				onClose={() => setAnchor(null)}
				items={[
					{ label: 'Open', onClick: () => {} },
					{ label: 'Copy email', onClick: () => {} },
					{
						label: 'Remove',
						destructive: true,
						separatorBefore: on('destructive'),
						onClick: () => {},
					},
				]}
			/>
		</>
	);
};

const Stage = ({ props }: { props: DemoProps }) => (
	<div className="flex w-full max-w-sm flex-col items-center gap-3">
		<Specimen props={props} />
	</div>
);

const demo: Demo = {
	overview: 'compact',
	controls: {
		destructive: { hint: 'behind a rule, and red before the press' },
	},
	hidden: [],
	props: { destructive: true },
	Stage,
	usage: (props) =>
		lines(
			'const [anchor, setAnchor] = useState(null);',
			'',
			'<ContextMenu',
			'  anchor={anchor}',
			'  items={[',
			"    { label: 'Open', onClick: open },",
			"    { label: 'Copy email', onClick: copy },",
			onOf({ props, key: 'destructive' })
				? "    { label: 'Remove', destructive: true, separatorBefore: true, onClick: remove },"
				: "    { label: 'Remove', onClick: remove },",
			'  ]}',
			'  onClose={() => setAnchor(null)}',
			'/>',
		),
};

export default demo;
