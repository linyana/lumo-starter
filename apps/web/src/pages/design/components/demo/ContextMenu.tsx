import { Ellipsis } from 'lucide-react';
import { useState } from 'react';
import { Button, ContextMenu, type ContextMenuAnchor } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, onOf } from './util';

const Specimen = ({ props }: { props: DemoProps }) => {
	const destructive = onOf({ props, key: 'destructive' });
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
						destructive,
						separatorBefore: destructive,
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
			'const [anchor, setAnchor] = useState<ContextMenuAnchor>(null);',
			"const select = (action: string) => console.info('Selected:', action);",
			'',
			'return (',
			'  <>',
			'    <div',
			'      className="rounded-md border border-dashed px-3 py-6"',
			'      onContextMenu={(event) => {',
			'        event.preventDefault();',
			'        setAnchor({ x: event.clientX, y: event.clientY });',
			'      }}',
			'    >',
			'      Right-click anywhere in this box',
			'    </div>',
			'    <Button',
			'      variant="ghost"',
			'      size="icon-sm"',
			'      aria-label="Row actions"',
			'      icon={<Ellipsis />}',
			'      onClick={(event) => setAnchor(event.currentTarget)}',
			'    />',
			'    <ContextMenu',
			'      anchor={anchor}',
			'      items={[',
			"        { label: 'Open', onClick: () => select('Open') },",
			"        { label: 'Copy email', onClick: () => select('Copy email') },",
			'        {',
			"          label: 'Remove',",
			onOf({ props, key: 'destructive' }) && '          destructive: true,',
			onOf({ props, key: 'destructive' }) && '          separatorBefore: true,',
			"          onClick: () => select('Remove'),",
			'        },',
			'      ]}',
			'      onClose={() => setAnchor(null)}',
			'    />',
			'  </>',
			');',
		),
};

export default demo;
