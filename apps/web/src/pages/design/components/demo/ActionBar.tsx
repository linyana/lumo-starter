import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components';
import { useToast } from '@/components/ui/feedback/toast';
import { ActionBar } from '@/components/ui/overlay/action-bar';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf } from './util';

// The bar a selection turns on. The page shows it by selecting something, so the demo's own button
// stands in for that press; the bar itself is fixed to the window and rises from its edge.
const Specimen = ({ props }: { props: DemoProps }) => {
	const [visible, setVisible] = useState(false);
	const toast = useToast();
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<>
			<Button variant="outline" onClick={() => setVisible((open) => !open)}>
				{visible ? 'Clear the selection' : 'Select 2 rows'}
			</Button>
			<p className="text-xs text-muted-foreground">The bar is drawn over the window's foot.</p>
			<ActionBar visible={visible}>
				<p className="text-sm">{on('count') ? '2 rows selected' : 'A row selected'}</p>
				<div className="ms-auto flex items-center gap-2">
					<Button variant="ghost" size="sm" onClick={() => setVisible(false)}>
						Clear
					</Button>
					<Button
						variant="outline"
						size="sm"
						color="destructive"
						icon={on('icon') ? <Trash2 /> : undefined}
						onClick={() => {
							toast.add({ title: 'Deleted', type: 'success' });
							setVisible(false);
						}}
					>
						Delete
					</Button>
				</div>
			</ActionBar>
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
		count: { hint: 'what is selected, said in the plural' },
		icon: { hint: 'a glyph on the action' },
	},
	hidden: [],
	props: { count: true, icon: true },
	Stage,
	usage: (props) => {
		const count = onOf({ props, key: 'count' });
		const icon = onOf({ props, key: 'icon' });

		return lines(
			`const selected = ['ada', 'mori'];`,
			'',
			'<ActionBar visible={selected.length > 0}>',
			`  <p>${count ? '{selected.length} rows selected' : 'A row selected'}</p>`,
			`  <Button${icon ? ' icon={<Trash2 />}' : ''} color="destructive">Delete</Button>`,
			'</ActionBar>',
		);
	},
};

export default demo;
