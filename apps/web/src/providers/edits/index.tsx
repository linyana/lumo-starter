import { CircleCheck } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { useBlocker, type BlockerFunction } from 'react-router';
import { ActionBar, Button, FormWatcherContext, Spinner } from '@/components';
import type { FormWatcher } from '@/components';
import { refuse, registerGuard, syncEdits, useEdits } from './store';

export { attempt } from './store';

const WATCHER: FormWatcher = { register: registerGuard, refresh: syncEdits };

/**
 * Reads through the store, never through a render closure: a page discards and navigates in the
 * same tick, long before the tree has re-rendered. Only the pathname counts, because list filters
 * are written into the search string — typing in a search box must not read as leaving the page.
 */
const blockWhenDirty: BlockerFunction = ({ currentLocation, nextLocation }) =>
	useEdits.getState().dirty && currentLocation.pathname !== nextLocation.pathname;

export const EditsProvider = ({ children }: { children: ReactNode }) => {
	const edits = useEdits();

	const blocker = useBlocker(blockWhenDirty);

	useEffect(() => {
		if (blocker.state !== 'blocked') return;

		blocker.reset();
		refuse();
	}, [blocker]);

	const inset = edits.phase !== 'idle';
	const visible = edits.dirty || inset;

	return (
		<FormWatcherContext.Provider value={WATCHER}>
			{children}

			<ActionBar visible={visible} attention={edits.shake} compact={inset} aboveModal>
				{edits.phase === 'saving' ? (
					<p className="flex items-center gap-2 text-sm">
						<Spinner size={1} label={null} />
						Saving…
					</p>
				) : edits.phase === 'success' ? (
					<p className="flex items-center gap-2 text-sm text-success">
						<CircleCheck className="size-4" />
						{edits.success}
					</p>
				) : (
					<>
						<p className="min-w-0 truncate text-sm">
							Unsaved changes
							{edits.hint === '' ? null : (
								<span className="text-muted-foreground"> · {edits.hint}</span>
							)}
						</p>
						<div className="ms-auto flex items-center gap-2">
							<Button variant="ghost" size="sm" onClick={edits.discard}>
								Discard
							</Button>
							{edits.save === null ? null : (
								<Button size="sm" onClick={edits.save}>
									Save
								</Button>
							)}
						</div>
					</>
				)}
			</ActionBar>
		</FormWatcherContext.Provider>
	);
};
