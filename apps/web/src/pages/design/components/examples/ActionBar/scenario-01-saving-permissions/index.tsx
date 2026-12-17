import { CircleCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ActionBar, Button, Spinner } from '@/components';
import type { DemoScenario } from '../../../registry';
import { lines } from '../../util';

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

const scenario: DemoScenario = {
	title: 'Saving role permissions',
	note: 'Click Save to see the bar shrink to a status, then Edit again to expand it.',
	code: savePermissionsCode,
	props: {},
	Preview: SavePermissions,
};

export default scenario;
