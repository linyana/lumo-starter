import { createContext, useContext, useEffect, useRef } from 'react';
import type { FormInstance } from './types';

export type FormGuard = {
	/** What the host names while this form is the one carrying unsaved edits. */
	hint?: string;
	busy?: boolean;
	/** `null` leaves saving to the page; `undefined` saves by submitting this form. */
	save?: (() => void) | null;
	/** `undefined` discards by resetting this form to what it opened with. */
	discard?: () => void;
	/** Only to exempt a submittable form that must not hold the reader back. */
	watch?: boolean;
};

export type FormWatcher = {
	register: (args: { form: FormInstance; read: () => FormGuard }) => () => void;
	refresh: () => void;
};

export const FormWatcherContext = createContext<FormWatcher | null>(null);

export const useFormGuard = ({
	form,
	guard,
	submittable,
	autosave,
}: {
	form: FormInstance;
	guard?: FormGuard;
	submittable: boolean;
	autosave: boolean;
}): void => {
	const watcher = useContext(FormWatcherContext);
	const latest = useRef(guard);
	latest.current = guard;

	const watched = guard?.watch !== false && !autosave && submittable;

	useEffect(() => {
		if (watcher === null || !watched) return;

		return watcher.register({ form, read: () => latest.current ?? {} });
	}, [watcher, form, watched]);

	/**
	 * `hint` and `busy` arrive with a page render, not with a form notification, so the host has to
	 * be told to look again — while the registration above stays put.
	 */
	useEffect(() => {
		if (watcher === null || !watched) return;

		watcher.refresh();
	});
};
