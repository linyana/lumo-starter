import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import { useMemo, useRef, type ComponentProps } from 'react';
import { useFieldShake } from '@/components/ui/form/field/parts';
import { cn, mergeRefs } from '@/lib/utils';

export type ComboboxInputGroupProps = Omit<
	ComponentProps<typeof BaseCombobox.InputGroup>,
	'className'
> & {
	className?: string;
};

export function ComboboxInputGroup({ className, ref, ...props }: ComboboxInputGroupProps) {
	const root = useRef<HTMLDivElement>(null);
	useFieldShake(root);
	const setRoot = useMemo(() => mergeRefs({ refs: [root, ref] }), [ref]);

	return (
		<BaseCombobox.InputGroup
			ref={setRoot}
			data-slot="combobox-input-group"
			className={cn('relative', 'has-data-[slot=combobox-clear]:[&_input]:pe-16', className)}
			{...props}
		/>
	);
}
