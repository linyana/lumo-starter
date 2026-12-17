import type { ReactNode } from 'react';
import type { SlotClassNames } from '@/components/types';
import {
	ComboboxEmpty,
	ComboboxItem,
	ComboboxItemIndicator,
	ComboboxList,
	ComboboxPopup,
	ComboboxPortal,
	ComboboxPositioner,
} from '@/components/ui/form/combobox/parts';
import { dropdownPopupMotion } from '@/lib/surface';
import { cn } from '@/lib/utils';
import type { SelectOption, SelectSlots } from './types';

export type SelectOptionsProps<Value> = {
	byValue: Map<Value, SelectOption<Value>>;
	labelOf: (item: Value) => ReactNode;
	disabledOf: (option: SelectOption<Value> | undefined, item: Value) => boolean;
	empty: ReactNode;
	classNames?: SlotClassNames<SelectSlots>;
};

export function SelectOptions<Value>({
	byValue,
	labelOf,
	disabledOf,
	empty,
	classNames,
}: SelectOptionsProps<Value>) {
	return (
		<ComboboxPortal>
			<ComboboxPositioner>
				<ComboboxPopup className={cn(dropdownPopupMotion, classNames?.popup)}>
					<ComboboxEmpty className={classNames?.empty}>{empty}</ComboboxEmpty>
					<ComboboxList className={classNames?.list}>
						{(item: Value) => {
							const option = byValue.get(item);

							return (
								<ComboboxItem
									key={String(item)}
									value={item}
									disabled={disabledOf(option, item)}
									className={cn(classNames?.item, option?.className)}
								>
									<span className="min-w-0 flex-1 truncate">{option?.label ?? labelOf(item)}</span>
									<ComboboxItemIndicator className={cn('ms-2', classNames?.indicator)} />
								</ComboboxItem>
							);
						}}
					</ComboboxList>
				</ComboboxPopup>
			</ComboboxPositioner>
		</ComboboxPortal>
	);
}
