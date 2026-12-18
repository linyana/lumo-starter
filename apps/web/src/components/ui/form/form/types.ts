import type { ReactNode } from 'react';
import type { ZodError, ZodType } from 'zod';
import type { AutoSaveHandle } from '@/components/ui/form/auto-save/types';
import type { FormGuard } from './guard';
import type { FormRootProps } from './parts';

export type { AutoSaveHandle } from '@/components/ui/form/auto-save/types';
export type { FormGuard, FormWatcher } from './guard';

export type FormErrors = Record<string, FormError>;

export type FormError = string | string[];

export type FormValues = Record<string, unknown>;

export type FormConfig = {
	schema?: ZodType;
	onSubmit?: (values: never) => void | boolean | Promise<unknown>;
	onChange?: (values: FormValues) => void;
	settle?: number;
	element?: { current: HTMLFormElement | null };
};

export type FormInstance = {
	readonly errors: FormErrors;
	readonly epoch: number;
	values: () => FormValues;
	changed: () => boolean;
	revision: (name: string) => number;
	nudge: (name: string) => number;
	shake: (name: string) => void;
	get: (name: string) => unknown;
	set: (update: { name: string; value: unknown }) => void;
	notify: () => void;
	subscribe: (watcher: () => void) => () => void;
	reset: (name?: string) => void;
	clear: (name: string) => void;
	seed: (values?: FormValues) => void;
	submit: () => Promise<boolean>;
	setErrors: (input: FormErrors | ZodError) => void;
	setApiError: (error: unknown) => boolean;
	config: (next: FormConfig) => void;
};

export type FormArgs = {
	form: FormInstance;
};

export type WatchArgs = FormArgs & {
	name: string;
};

export type FormContextValue = {
	form: FormInstance;
	schema?: ZodType;
};

export type FormSubmissionProps<Input> = {
	form?: FormInstance;
	schema?: ZodType<Input>;
	initial?: FormValues;
	autosave?: AutoSaveHandle;
	commitOn?: 'leave' | 'change';
	/**
	 * Opts this form into the host's unsaved-edits flow (bar, navigation guard, `attempt`). Forms
	 * without it are never watched.
	 */
	guard?: FormGuard;
	onSubmit?: (values: Input) => void | boolean | Promise<unknown>;
	onChange?: (values: FormValues) => void;
	settle?: number;
	children: ReactNode;
};

export type FormProps<
	Input,
	Values extends Record<string, unknown> = Record<string, unknown>,
> = FormSubmissionProps<Input> &
	Omit<FormRootProps<Values>, 'errors' | 'children' | 'onSubmit' | 'onFormSubmit' | 'onChange'>;
