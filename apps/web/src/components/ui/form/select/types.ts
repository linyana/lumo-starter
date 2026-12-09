import type { ReactNode } from 'react';
import type { SlotClassNames } from '@/components/types';
import type { SelectTriggerProps } from './parts';

export type SelectOption<Value = string> = {
	value: Value;
	label: ReactNode;
	className?: string;
	disabled?: boolean;
};

export type SelectSlots =
	| 'group'
	| 'trigger'
	| 'clear'
	| 'value'
	| 'popup'
	| 'list'
	| 'item'
	| 'chips'
	| 'chip'
	| 'chipRemove'
	| 'search'
	| 'empty'
	| 'indicator';

export type SelectSharedProps<Value> = {
	options: SelectOption<Value>[];
	ariaLabel?: string;
	placeholder?: string;
	/** Typing into the field filters the list. On by default. */
	searchable?: boolean;
	size?: SelectTriggerProps['size'];
	disabled?: boolean;
	loading?: boolean;
	invalid?: boolean;
	name?: string;
	id?: string;
	required?: boolean;
	clearable?: boolean;
	clearLabel?: string;
	empty?: ReactNode;
	className?: string;
	classNames?: SlotClassNames<SelectSlots>;
};

export type SingleSelectProps<Value = string> = SelectSharedProps<Value> & {
	multiple?: false;
	value?: Value | null;
	defaultValue?: Value | null;
	onChange?: (value: Value | null) => void;
};

export type MultipleSelectProps<Value = string> = SelectSharedProps<Value> & {
	multiple: true;
	value?: Value[];
	defaultValue?: Value[];
	onChange?: (value: Value[]) => void;
	maxCount?: number;
	maxTagCount?: number;
	maxTagPlaceholder?: (omitted: Value[]) => ReactNode;
};

export type SelectProps<Value = string> = SingleSelectProps<Value> | MultipleSelectProps<Value>;
