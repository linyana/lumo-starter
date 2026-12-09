import { SearchableSingle } from './single-search';
import { MultipleSelect } from './multiple';
import { SingleSelect } from './single';
import type { SelectProps } from './types';

export type {
	MultipleSelectProps,
	SelectOption,
	SelectProps,
	SelectSlots,
	SelectSharedProps,
	SingleSelectProps,
} from './types';

export const Select = <Value = string,>(props: SelectProps<Value>) => {
	if (props.multiple === true) return <MultipleSelect {...props} />;
	if (props.searchable === false) return <SingleSelect {...props} />;

	return <SearchableSingle {...props} />;
};
