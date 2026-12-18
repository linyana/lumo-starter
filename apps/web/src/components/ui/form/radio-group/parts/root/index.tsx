import { RadioGroup as BaseRadioGroup, type RadioGroupProps } from '@base-ui/react/radio-group';
import { useMemo, useRef } from 'react';
import { useFieldShake } from '@/components/ui/form/field/parts';
import { cn, mergeRefs } from '@/lib/utils';

export type RadioGroupRootProps<Value = unknown> = Omit<RadioGroupProps<Value>, 'className'> & {
	className?: string;
};

export function RadioGroupRoot<Value>({ className, ref, ...props }: RadioGroupRootProps<Value>) {
	const root = useRef<HTMLElement>(null);
	useFieldShake(root);
	const setRoot = useMemo(() => mergeRefs({ refs: [root, ref] }), [ref]);

	return (
		<BaseRadioGroup
			ref={setRoot}
			data-slot="radio-group"
			className={cn('grid gap-2', className)}
			{...props}
		/>
	);
}
