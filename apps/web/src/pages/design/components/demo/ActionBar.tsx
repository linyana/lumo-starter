import { CircleCheck, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ActionBar, Button, Spinner, useToast } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, onOf } from './util';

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

const SAVE_DELAY_MS = 700;
type SavePhase = 'closed' | 'editing' | 'saving' | 'saved';

const SavePermissions = () => {
	const [phase, setPhase] = useState<SavePhase>('closed');
	const saving = phase === 'saving';
	const saved = phase === 'saved';

	useEffect(() => {
		if (!saving) return;
		const timer = window.setTimeout(() => setPhase('saved'), SAVE_DELAY_MS);
		return () => window.clearTimeout(timer);
	}, [saving]);

	return (
		<div className="flex w-full max-w-sm flex-col items-center gap-3 text-center">
			<Button
				variant="outline"
				disabled={saving || phase === 'editing'}
				onClick={() => setPhase('editing')}
			>
				{saved ? 'Edit again' : 'Edit role permissions'}
			</Button>
			<p className="text-xs text-muted-foreground">Changes in this example are not persisted.</p>
			<ActionBar visible={phase !== 'closed'} compact={saving || saved}>
				{saving || saved ? (
					<p role="status" className="flex min-w-0 items-center gap-2 text-sm">
						{saving ? (
							<>
								<Spinner size={1} label={null} />
								Saving…
							</>
						) : (
							<>
								<CircleCheck aria-hidden="true" className="size-4 shrink-0 text-success" />
								Role permissions saved
							</>
						)}
					</p>
				) : (
					<>
						<p className="min-w-0 truncate text-sm">
							Unsaved changes <span className="text-muted-foreground">· Role permissions</span>
						</p>
						<div className="ms-auto flex items-center gap-2">
							<Button variant="ghost" size="sm" onClick={() => setPhase('closed')}>
								Discard
							</Button>
							<Button size="sm" onClick={() => setPhase('saving')}>
								Save
							</Button>
						</div>
					</>
				)}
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

const savePermissionsCode = () =>
	lines(
		"const [phase, setPhase] = useState<'closed' | 'editing' | 'saving' | 'saved'>('closed');",
		"const saving = phase === 'saving';",
		"const saved = phase === 'saved';",
		'',
		'useEffect(() => {',
		'  if (!saving) return;',
		`  const timer = window.setTimeout(() => setPhase('saved'), ${SAVE_DELAY_MS});`,
		'  return () => window.clearTimeout(timer);',
		'}, [saving]);',
		'',
		'return (',
		'  <>',
		'    <Button',
		'      variant="outline"',
		"      disabled={saving || phase === 'editing'}",
		"      onClick={() => setPhase('editing')}",
		'    >',
		"      {saved ? 'Edit again' : 'Edit role permissions'}",
		'    </Button>',
		"    <ActionBar visible={phase !== 'closed'} compact={saving || saved}>",
		'      {saving || saved ? (',
		'        <p role="status" className="flex min-w-0 items-center gap-2 text-sm">',
		'          {saving ? (',
		'            <>',
		'              <Spinner size={1} label={null} />',
		'              Saving…',
		'            </>',
		'          ) : (',
		'            <>',
		'              <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-success" />',
		'              Role permissions saved',
		'            </>',
		'          )}',
		'        </p>',
		'      ) : (',
		'        <>',
		'          <p className="min-w-0 truncate text-sm">',
		'            Unsaved changes <span className="text-muted-foreground">· Role permissions</span>',
		'          </p>',
		'          <div className="ms-auto flex items-center gap-2">',
		'            <Button variant="ghost" size="sm" onClick={() => setPhase(\'closed\')}>',
		'              Discard',
		'            </Button>',
		'            <Button size="sm" onClick={() => setPhase(\'saving\')}>Save</Button>',
		'          </div>',
		'        </>',
		'      )}',
		'    </ActionBar>',
		'  </>',
		');',
	);

const bulkSelectionProps = { count: true, icon: true };

const demo: Demo = {
	overview: 'compact',
	controls: {
		count: { hint: 'Show how many rows are selected', when: (props) => 'count' in props },
		icon: { hint: 'Show a trash icon on Delete', when: (props) => 'icon' in props },
	},
	hidden: [],
	props: bulkSelectionProps,
	Stage: BulkSelection,
	scenarios: [
		{
			title: 'Batch selection',
			note: 'Show the bar while rows are selected. Clear the selection to dismiss it.',
			code: bulkSelectionCode,
			props: bulkSelectionProps,
			render: ({ props }) => <BulkSelection props={props} />,
		},
		{
			title: 'Saving role permissions',
			note: 'Click Save in the bar to watch it shrink. Click Edit again to expand the same bar.',
			code: savePermissionsCode,
			props: {},
			render: () => <SavePermissions />,
		},
	],
	usage: bulkSelectionCode,
};

export default demo;
