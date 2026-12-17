import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ActionBar, Button, useToast } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { lines, onOf } from '../../util';

const BulkSelection = ({ props }: { props: DemoProps }) => {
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

const bulkSelectionCode = (props: DemoProps) => {
	const count = onOf({ props, key: 'count' });
	const icon = onOf({ props, key: 'icon' });

	return lines(
		'const [visible, setVisible] = useState(false);',
		'const toast = useToast();',
		'',
		'return (',
		'  <>',
		'    <Button variant="outline" onClick={() => setVisible((open) => !open)}>',
		"      {visible ? 'Clear the selection' : 'Select 2 rows'}",
		'    </Button>',
		'    <ActionBar visible={visible}>',
		`      <p className="text-sm">${count ? '2 rows selected' : 'Rows selected'}</p>`,
		'      <div className="ms-auto flex items-center gap-2">',
		'        <Button variant="ghost" size="sm" onClick={() => setVisible(false)}>',
		'          Clear',
		'        </Button>',
		'        <Button',
		'          variant="outline"',
		'          size="sm"',
		'          color="destructive"',
		icon && '          icon={<Trash2 />}',
		'          onClick={() => {',
		"            toast.add({ title: 'Deleted', type: 'success' });",
		'            setVisible(false);',
		'          }}',
		'        >',
		'          Delete',
		'        </Button>',
		'      </div>',
		'    </ActionBar>',
		'  </>',
		');',
	);
};

const bulkSelectionProps = { count: true, icon: true };

const demo: Demo = {
	overview: 'compact',
	title: 'Batch selection',
	note: 'Show the bar while rows are selected. Clear the selection to dismiss it.',
	controls: {
		count: { hint: 'Show how many rows are selected', when: (props) => 'count' in props },
		icon: { hint: 'Show a trash icon on Delete', when: (props) => 'icon' in props },
	},
	props: bulkSelectionProps,
	Stage: BulkSelection,
	usage: bulkSelectionCode,
};

export default demo;
