import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ActionBar, Button, useToast } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, onOf } from './util';

const Stage = ({ props }: { props: DemoProps }) => {
	const [visible, setVisible] = useState(false);
	const toast = useToast();
	const count = onOf({ props, key: 'count' });
	const icon = onOf({ props, key: 'icon' });

	return (
		<div className="flex w-full max-w-sm flex-col items-center gap-3">
			<Button variant="outline" onClick={() => setVisible((open) => !open)}>
				{visible ? 'Clear the selection' : 'Select 2 rows'}
			</Button>
			<p className="text-xs text-muted-foreground">The bar appears at the bottom of the window.</p>
			<ActionBar visible={visible}>
				<p className="text-sm">{count ? '2 rows selected' : 'Rows selected'}</p>
				<div className="ms-auto flex items-center gap-2">
					<Button variant="ghost" size="sm" onClick={() => setVisible(false)}>
						Clear
					</Button>
					<Button
						variant="outline"
						size="sm"
						color="destructive"
						icon={icon ? <Trash2 /> : undefined}
						onClick={() => {
							toast.add({ title: 'Deleted', type: 'success' });
							setVisible(false);
						}}
					>
						Delete
					</Button>
				</div>
			</ActionBar>
		</div>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		count: { hint: 'Show how many rows are selected' },
		icon: { hint: 'Show a trash icon on Delete' },
	},
	hidden: [],
	props: { count: true, icon: true },
	Stage,
	usage: (props) => {
		const count = onOf({ props, key: 'count' });
		const icon = onOf({ props, key: 'icon' });

		return lines(
			'const [visible, setVisible] = useState(false);',
			'',
			'return (',
			'  <>',
			'    <Button onClick={() => setVisible((open) => !open)}>',
			"      {visible ? 'Clear the selection' : 'Select 2 rows'}",
			'    </Button>',
			'    <ActionBar visible={visible}>',
			`      <p>${count ? '2 rows selected' : 'Rows selected'}</p>`,
			`      <Button variant="outline" color="destructive"${icon ? ' icon={<Trash2 />}' : ''} onClick={() => setVisible(false)}>`,
			'        Delete',
			'      </Button>',
			'    </ActionBar>',
			'  </>',
			');',
		);
	},
};

export default demo;
