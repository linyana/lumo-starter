import { Combobox as BaseCombobox } from '@base-ui/react/combobox';

export function ComboboxRoot<Value, Multiple extends boolean | undefined = false, Item = Value>(
	props: BaseCombobox.Root.Props<Value, Multiple, Item>,
) {
	return (
		<BaseCombobox.Root<Value, Multiple, Item>
			// @ts-expect-error Base UI 1.9 supports 'always' at runtime but omits it from Combobox.Root's type.
			autoHighlight="always"
			{...props}
		/>
	);
}
