import { create } from 'zustand';
import type { FormGuard, FormInstance } from '@/components';

type Guard = {
	form: FormInstance;
	read: () => FormGuard;
};

export type EditsPhase = 'idle' | 'saving' | 'success';

export type Edits = {
	dirty: boolean;
	/** Bumped every time an action was refused; the bar replays its sway on change. */
	shake: number;
	hint: string;
	phase: EditsPhase;
	success: string;
	save: (() => void) | null;
	discard: () => void;
};

const SUCCESS_MS = 1200;

let successTimer: ReturnType<typeof setTimeout> | null = null;

const clearSuccess = (): void => {
	if (successTimer === null) return;

	clearTimeout(successTimer);
	successTimer = null;
};

const guards = new Map<FormInstance, Guard>();

/**
 * The most recently registered dirty form owns the bar, so a dialog mounted over a page speaks for
 * the whole screen instead of the page underneath it.
 */
const activeOf = (): Guard | undefined => {
	let active: Guard | undefined;
	for (const guard of guards.values()) if (guard.form.changed()) active = guard;
	return active;
};

const actionsOf = (guard: Guard) => {
	const held = guard.read();

	return {
		hint: held.hint ?? '',
		success: held.success ?? 'Saved',
		save: held.save === undefined ? guard.form.submit : held.save,
		discard: held.discard ?? guard.form.reset,
	};
};

const saveActive = (): void => {
	if (useEdits.getState().phase === 'saving') return;

	const active = activeOf();
	if (active === undefined) return;

	const actions = actionsOf(active);
	const save = actions.save;
	if (save === null) return;

	clearSuccess();
	useEdits.setState({ phase: 'saving', success: '' });

	const fail = (): void => {
		useEdits.setState({ phase: 'idle' });
		syncEdits();
	};

	const finish = (ok: boolean): void => {
		if (!ok) {
			fail();
			return;
		}

		const current = activeOf();
		if (current !== undefined && current !== active) {
			useEdits.setState({ phase: 'idle', success: '' });
			syncEdits();
			return;
		}

		useEdits.setState({ phase: 'success', success: actions.success });
		successTimer = setTimeout(() => {
			successTimer = null;
			useEdits.setState({ phase: 'idle', success: '' });
			syncEdits();
		}, SUCCESS_MS);
	};

	let result: void | boolean | Promise<unknown>;
	try {
		result = save();
	} catch {
		fail();
		return;
	}

	if (result !== null && typeof result === 'object' && 'then' in result) {
		void Promise.resolve(result).then(
			(value) => finish(value !== false),
			() => finish(false),
		);
		return;
	}

	finish(result !== false);
};

const discardActive = (): void => {
	const active = activeOf();
	if (active === undefined) return;

	clearSuccess();
	useEdits.setState({ phase: 'idle', success: '' });
	actionsOf(active).discard();
};

export const useEdits = create<Edits>()(() => ({
	dirty: false,
	shake: 0,
	hint: '',
	phase: 'idle',
	success: '',
	save: null,
	discard: discardActive,
}));

export const syncEdits = (): void => {
	const active = activeOf();
	const held = active === undefined ? undefined : actionsOf(active);
	const current = useEdits.getState();

	const dirty = active !== undefined;
	const hint = held?.hint ?? '';
	const save = held?.save == null ? null : saveActive;
	const interrupted = current.phase === 'success' && dirty;

	if (interrupted) clearSuccess();

	if (!interrupted && current.dirty === dirty && current.hint === hint && current.save === save)
		return;

	useEdits.setState({
		dirty,
		hint,
		save,
		...(interrupted ? { phase: 'idle' as const, success: '' } : {}),
	});
};

export const refuse = (): void => {
	useEdits.setState((state) => ({ shake: state.shake + 1 }));
};

/** Runs now unless a form is dirty, in which case the bar sways and the action is dropped. */
export const attempt = (run: () => void): void => {
	if (activeOf() === undefined) {
		run();
		return;
	}

	refuse();
};

export const registerGuard = ({
	form,
	read,
}: {
	form: FormInstance;
	read: () => FormGuard;
}): (() => void) => {
	guards.set(form, { form, read });

	const off = form.subscribe(syncEdits);
	syncEdits();

	return () => {
		off();
		guards.delete(form);
		syncEdits();
	};
};
