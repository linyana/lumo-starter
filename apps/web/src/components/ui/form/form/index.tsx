import { Fragment, useEffect, useLayoutEffect, useRef } from 'react';
import { useAutoSave } from '@/components/ui/form/auto-save/use-auto-save';
import { FieldWiringProvider } from '@/components/ui/form/field/wiring';
import { useFormGuard } from './guard';
import { FormProvider, useForm } from './instance';
import { FormRoot } from './parts';
import type { FormProps, FormValues } from './types';

export { useChanged, useForm, useFormContext, useWatch } from '@/components/ui/form/form/instance';
export { FormWatcherContext } from './guard';
export type { FormGuard, FormWatcher } from './guard';
export type { AutoSaveHandle } from '@/components/ui/form/auto-save/types';
export type {
	FormArgs,
	FormErrors,
	FormInstance,
	FormProps,
	FormValues,
	WatchArgs,
} from '@/components/ui/form/form/types';

const NO_VALUES: FormValues = {};

export const Form = <Input, Values extends Record<string, unknown> = Record<string, unknown>>({
	form,
	schema,
	initial,
	autosave,
	commitOn,
	onSubmit,
	onChange,
	settle,
	guard,
	children,
	...props
}: FormProps<Input, Values>) => {
	const own = useForm();
	const instance = form ?? own;
	const element = useRef<HTMLFormElement>(null);
	const opened = useRef(false);
	const handed = useRef(false);
	const latest = useRef(instance);
	latest.current = instance;

	const wiring = useAutoSave({
		form: instance,
		schema,
		initial: initial ?? NO_VALUES,
		autosave,
		commitOn,
	});

	useFormGuard({
		form: instance,
		guard,
		autosave: autosave !== undefined,
	});

	useLayoutEffect(() => {
		if (Object.keys(latest.current.errors).length > 0) latest.current.setErrors({});
		latest.current.notify();
	}, []);

	useEffect(() => {
		const node = element.current;
		if (node === null) return;

		const capture = (): void => {
			handed.current = false;
			if (node.querySelector('[data-slot="field"][data-invalid]') === null) return;

			window.setTimeout(() => {
				if (handed.current) return;

				const first = node.querySelector<HTMLElement>(
					'[data-slot="field"][data-invalid][data-field-name]',
				);
				const name = first?.dataset.fieldName;
				if (name !== undefined && name !== '') latest.current.shake(name);
			}, 0);
		};

		node.addEventListener('submit', capture, true);
		return () => node.removeEventListener('submit', capture, true);
	}, []);

	if (!opened.current) {
		instance.seed(initial);
		opened.current = true;
	}
	instance.config({ schema, onSubmit, onChange, settle, element });

	return (
		<FormProvider value={{ form: instance, schema }}>
			<FieldWiringProvider wiring={wiring}>
				<FormRoot
					{...props}
					ref={element}
					errors={instance.errors}
					onFormSubmit={() => {
						handed.current = true;
						return latest.current.submit();
					}}
				>
					<Fragment key={instance.epoch}>{children}</Fragment>
				</FormRoot>
			</FieldWiringProvider>
		</FormProvider>
	);
};
