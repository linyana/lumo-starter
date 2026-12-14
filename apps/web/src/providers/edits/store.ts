import { create } from 'zustand';
import type { FormGuard, FormInstance } from '@/components';

type Guard = {
	form: FormInstance;
	read: () => FormGuard;
};

export type Edits = {
	dirty: boolean;
	/** Bumped every time an action was refused; the bar replays its sway on change. */
	shake: number;
	hint: string;
	busy: boolean;
	save: (() => void) | null;
	discard: () => void;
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
		busy: held.busy ?? false,
		save: held.save === undefined ? guard.form.submit : held.save,
		discard: held.discard ?? guard.form.reset,
	};
};

const saveActive = (): void => {
	const active = activeOf();
	if (active === undefined) return;

	actionsOf(active).save?.();
};

const discardActive = (): void => {
	const active = activeOf();
	if (active === undefined) return;

	actionsOf(active).discard();
};

export const useEdits = create<Edits>()(() => ({
	dirty: false,
	shake: 0,
	hint: '',
	busy: false,
	save: null,
	discard: discardActive,
}));

export const syncEdits = (): void => {
	const active = activeOf();
	const held = active === undefined ? undefined : actionsOf(active);
	const current = useEdits.getState();

	const dirty = active !== undefined;
	const hint = held?.hint ?? '';
	const busy = held?.busy ?? false;
	const save = held?.save == null ? null : saveActive;

	if (
		current.dirty === dirty &&
		current.hint === hint &&
		current.busy === busy &&
		current.save === save
	)
		return;

	useEdits.setState({ dirty, hint, busy, save });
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
