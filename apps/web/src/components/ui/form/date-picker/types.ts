import type { ReactNode } from 'react';
import type { SlotClassNames } from '@/components/types';
import type { Picker } from './date';

export type DateRange = [Date | null, Date | null];

export type DatePickerSize = 'sm' | 'md' | 'lg';

export type DatePickerPreset = {
	label: ReactNode;
	value: Date;
};

export type DateRangePickerPreset = {
	label: ReactNode;
	value: DateRange;
};

export type DatePickerSlots =
	| 'trigger'
	| 'fields'
	| 'separator'
	| 'popup'
	| 'panel'
	| 'header'
	| 'grid'
	| 'cell'
	| 'footer'
	| 'presets'
	| 'preview';

type DatePickerSharedProps = {
	/** Granularity of the panel and of the value. Defaults to `date`. */
	picker?: Picker;
	/** Token format for the field segments and the hidden input. Defaults from `picker`. */
	format?: string;
	/** Trigger height and text scale. */
	size?: DatePickerSize;
	/** Keep the value readable but close every path into the calendar. */
	disabled?: boolean;
	/** Offer a clear button while a value is set. */
	clearable?: boolean;
	/** Accessible name of the clear button. */
	clearLabel?: string;
	/** Turn the trigger edge destructive and mark the control invalid. */
	invalid?: boolean;
	/** Mark the hidden input as required. */
	required?: boolean;
	/** Emit the formatted value in a hidden input, one per end for a range. */
	name?: string;
	/** Id of the trigger. */
	id?: string;
	/** Accessible name of the field and the calendar. */
	ariaLabel?: string;
	/** Earliest day the calendar offers, inclusive. */
	minDate?: Date;
	/** Latest day the calendar offers, inclusive. */
	maxDate?: Date;
	/** Rule the calendar applies to every cell. */
	disabledDate?: (date: Date) => boolean;
	/** 0 is Sunday; defaults to 0. */
	weekStartsOn?: number;
	/** Controlled popup visibility. */
	open?: boolean;
	/** Initial popup visibility when `open` is not given. */
	defaultOpen?: boolean;
	/** Fires when the popup opens or closes. */
	onOpenChange?: (open: boolean) => void;
	/** Fires when the visible month or the panel granularity moves. */
	onPanelChange?: (date: Date) => void;
	/** Classes on the trigger, the one element a page usually sizes. */
	className?: string;
	/** Classes per slot: trigger, fields, popup, panel, header, grid, cell, footer, and so on. */
	classNames?: SlotClassNames<DatePickerSlots>;
};

export type DatePickerProps = DatePickerSharedProps & {
	/** Controlled date. */
	value?: Date | null;
	/** Initial date when `value` is not given. */
	defaultValue?: Date | null;
	/** Fires with the chosen day, or null when cleared. */
	onChange?: (value: Date | null) => void;
	/** Text shown while the field is empty. */
	placeholder?: string;
	/** Shortcuts pinned beside the calendar. */
	presets?: readonly DatePickerPreset[];
	/** Show the Today link in the calendar footer. */
	showToday?: boolean;
	/** Text of the Today link. */
	todayLabel?: string;
	/** Content at the end of the calendar footer. */
	renderExtraFooter?: () => ReactNode;
};

export type DateRangePickerProps = DatePickerSharedProps & {
	/** Controlled range. */
	value?: DateRange | null;
	/** Initial range when `value` is not given. */
	defaultValue?: DateRange | null;
	/** Fires once both ends are chosen, or with null when cleared. */
	onChange?: (value: DateRange | null) => void;
	/** Fires as soon as one end is chosen, before the range is complete. */
	onCalendarChange?: (value: DateRange) => void;
	/** Text in the start field while it is empty. */
	startPlaceholder?: string;
	/** Text in the end field while it is empty. */
	endPlaceholder?: string;
	/** Mark between the two fields. */
	separator?: ReactNode;
	presets?: readonly DateRangePickerPreset[];
	renderExtraFooter?: () => ReactNode;
};
