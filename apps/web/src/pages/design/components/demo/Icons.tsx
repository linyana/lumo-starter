import { CircleCheck, CircleX, Trash2 } from 'lucide-react';
import { Button, FillIcon } from '@/components';
import type { Demo } from '../registry';
import { lines } from './util';

const Stage = () => (
	<div className="flex flex-col items-center gap-4">
		<div className="flex flex-wrap items-center justify-center gap-3">
			<Button variant="outline" icon={<CircleCheck className="text-success" />}>
				Published
			</Button>
			<Button variant="outline" color="destructive" icon={<CircleX />}>
				Failed
			</Button>
			<Button variant="ghost" size="icon-sm" aria-label="Delete" icon={<Trash2 />} />
			<FillIcon name="circle-exclamation" className="size-5 text-warning" />
		</div>
		<p className="font-mono text-[11px] text-muted-foreground">
			stroke 1.85 · the fill marks carry the same colour
		</p>
	</div>
);

/**
 * The library draws glyphs two ways: its own filled marks, where an outline would read as
 * secondary at 16px, and lucide's strokes everywhere else. Both take the type's colour, so this
 * demo is about the pair in the places a page puts them.
 */
const demo: Demo = {
	overview: 'compact',
	controls: {},
	hidden: [],
	props: {},
	Stage,
	usage: () =>
		lines(
			'return (',
			'  <>',
			'    <FillIcon name="circle-exclamation" className="size-5 text-warning" />',
			'    <Button variant="ghost" size="icon-sm" aria-label="Delete" icon={<Trash2 />} />',
			'  </>',
			');',
		),
};

export default demo;
