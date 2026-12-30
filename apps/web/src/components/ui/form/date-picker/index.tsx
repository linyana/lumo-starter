import { CalendarDays, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { tv } from 'tailwind-variants';
import { Button } from '@/components/ui/form/button';
import { useFieldShake } from '@/components/ui/form/field/parts';
import { PopoverRoot, PopoverTrigger } from '@/components/ui/overlay/popover/parts';
import type { SlotClassNames } from '@/components/types';
import { controlHeight, fieldShell, fieldText, shellWithin } from '@/lib/control';
import { cn } from '@/lib/utils';
import {
	EMPTY_PARTS,
	dateFromParts,
	dateKey,
	defaultFormat,
	formatDate,
	isDateDisabled,
	isEmptyParts,
	orderRange,
	partsOf,
	rangeKey,
	startOfDay,
	type DateParts,
	type Picker,
} from './date';
import { DateFields, DatePanel, RangeFields, type DatePanelHandle } from './parts';
import type { DatePickerProps, DatePickerSlots, DateRange, DateRangePickerProps } from './types';

export type {
	DatePickerPreset,
	DatePickerProps,
	DatePickerSize,
	DatePickerSlots,
	DateRange,
	DateRangePickerPreset,
	DateRangePickerProps,
} from './types';
export { PICKERS } from './date';
export type { DateParts, Picker, SegmentType } from './date';

const triggerVariants = tv({
	base: [
		fieldShell,
		shellWithin,
		'group/date relative flex w-full cursor-text items-center gap-2 text-left select-none',
	],
	variants: {
		size: {
			sm: `${controlHeight.sm} px-2.5 ${fieldText.sm}`,
			md: `${controlHeight.md} px-3 ${fieldText.md}`,
			lg: `${controlHeight.lg} px-3.5 ${fieldText.lg}`,
		},
	},
	defaultVariants: { size: 'md' },
});

const calendarIcon = 'size-4 shrink-0 text-muted-foreground';

type TriggerChromeProps = {
	children: ReactNode;
	size: NonNullable<DatePickerProps['size']>;
	disabled: boolean;
	invalid: boolean;
	id?: string;
	label: string;
	clearable: boolean;
	filled: boolean;
	clearLabel: string;
	triggerRef: RefObject<HTMLDivElement | null>;
	className?: string;
	classNames?: SlotClassNames<DatePickerSlots>;
	onOpen: () => void;
	onClear: () => void;
};

const calendarTrigger = cn(
	'flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground',
	'transition-colors duration-(--duration-state) hover:text-foreground',
	'focus-visible:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
	'data-popup-open:text-foreground disabled:pointer-events-none disabled:opacity-50',
);

function TriggerChrome({
	children,
	size,
	disabled,
	invalid,
	id,
	label,
	clearable,
	filled,
	clearLabel,
	triggerRef,
	className,
	classNames,
	onOpen,
	onClear,
}: TriggerChromeProps) {
	useFieldShake(triggerRef);

	return (
		<div
			ref={triggerRef}
			id={id}
			data-slot="date-picker-trigger"
			data-size={size}
			data-invalid={invalid || undefined}
			data-disabled={disabled || undefined}
			aria-invalid={invalid || undefined}
			aria-disabled={disabled || undefined}
			onClick={() => onOpen()}
			className={cn(triggerVariants({ size }), className, classNames?.trigger)}
		>
			{children}
			{clearable && filled && (
				<Button
					data-slot="date-picker-clear"
					variant="ghost"
					color="muted"
					size="2xs"
					pressable={false}
					icon={<X />}
					aria-label={clearLabel}
					disabled={disabled}
					onMouseDown={(event) => event.stopPropagation()}
					onClick={(event) => {
						event.stopPropagation();
						onClear();
					}}
				/>
			)}
			<PopoverTrigger
				disabled={disabled}
				aria-label={label}
				onClick={(event) => event.stopPropagation()}
				className={calendarTrigger}
			>
				<CalendarDays aria-hidden="true" className={calendarIcon} />
			</PopoverTrigger>
		</div>
	);
}

const disabledOn = ({
	date,
	picker,
	minDate,
	maxDate,
	disabledDate,
}: {
	date: Date;
	picker: Picker;
	minDate?: Date;
	maxDate?: Date;
	disabledDate?: (date: Date) => boolean;
}): boolean => isDateDisabled({ date, picker, minDate, maxDate, disabledDate });

export function DatePicker({
	value,
	defaultValue,
	onChange,
	picker = 'date',
	format,
	size = 'md',
	placeholder,
	disabled = false,
	clearable = false,
	clearLabel = 'Clear',
	invalid = false,
	required = false,
	name,
	id,
	ariaLabel,
	minDate,
	maxDate,
	disabledDate,
	weekStartsOn = 0,
	open: openProp,
	defaultOpen = false,
	onOpenChange,
	onPanelChange,
	showToday = true,
	todayLabel = 'Today',
	presets,
	renderExtraFooter,
	className,
	classNames,
}: DatePickerProps) {
	const triggerRef = useRef<HTMLDivElement>(null);
	const panelRef = useRef<DatePanelHandle>(null);
	const focusOnOpen = useRef(false);
	const [localOpen, setLocalOpen] = useState(defaultOpen);
	const open = openProp ?? localOpen;
	const [held, setHeld] = useState<Date | null>(defaultValue ?? null);
	const selected = value === undefined ? held : value;
	const [draft, setDraft] = useState<DateParts>(() => partsOf(selected));
	const seen = useRef(dateKey(selected));
	const key = dateKey(selected);
	if (key !== seen.current) {
		seen.current = key;
		setDraft(partsOf(selected));
	}

	const formatValue = format ?? defaultFormat[picker];
	const label = ariaLabel ?? placeholder ?? 'Select date';
	const todayDate = startOfDay(new Date());
	const todayDisabled = disabledOn({
		date: todayDate,
		picker,
		minDate,
		maxDate,
		disabledDate,
	});

	const restore = (): void => {
		triggerRef.current?.querySelector<HTMLElement>('[data-slot="date-picker-segment"]')?.focus();
	};

	const changeOpen = (next: boolean): void => {
		if (disabled || next === open) return;
		if (openProp === undefined) setLocalOpen(next);
		if (!next) {
			focusOnOpen.current = false;
			setDraft(partsOf(selected));
		}
		onOpenChange?.(next);
	};

	useEffect(() => {
		if (!open || !focusOnOpen.current) return;
		focusOnOpen.current = false;
		panelRef.current?.focus();
	}, [open]);

	const commit = (next: Date | null): void => {
		if (value === undefined) setHeld(next);
		onChange?.(next);
	};

	const changeParts = (next: DateParts, apply: boolean): void => {
		setDraft(next);
		if (!apply) return;

		const date = dateFromParts({ parts: next, picker });
		if (date !== null) commit(date);
		else if (isEmptyParts(next)) commit(null);
	};

	const pick = (date: Date): void => {
		changeOpen(false);
		setDraft(partsOf(date));
		commit(date);
		restore();
	};

	const clear = (): void => {
		setDraft(EMPTY_PARTS);
		commit(null);
	};

	const submit = (): void => {
		changeParts(draft, true);
		if (open) {
			panelRef.current?.focus();
			return;
		}
		focusOnOpen.current = true;
		changeOpen(true);
	};

	const applyPreset = (next: Date | DateRange): void => {
		if (next instanceof Date) pick(startOfDay(next));
	};

	const hidden = formatDate({ date: selected, format: formatValue });

	return (
		<>
			{name !== undefined && (
				<input type="hidden" name={name} value={hidden} disabled={disabled} required={required} />
			)}
			<PopoverRoot open={open} onOpenChange={changeOpen}>
				<TriggerChrome
					size={size}
					disabled={disabled}
					invalid={invalid}
					id={id}
					clearable={clearable}
					filled={selected !== null}
					clearLabel={clearLabel}
					label={label}
					triggerRef={triggerRef}
					className={className}
					classNames={classNames}
					onOpen={() => changeOpen(true)}
					onClear={clear}
				>
					<DateFields
						parts={draft}
						format={formatValue}
						placeholder={placeholder}
						ariaLabel={label}
						disabled={disabled}
						className={cn('flex-1', classNames?.fields)}
						onPartsChange={({ parts, commit }) => changeParts(parts, commit)}
						onOpen={() => changeOpen(true)}
						onSubmit={submit}
					/>
				</TriggerChrome>
				<DatePanel
					ref={panelRef}
					picker={picker}
					format={formatValue}
					range={false}
					start={selected}
					end={null}
					pending={false}
					syncKey={key}
					ariaLabel={label}
					anchor={triggerRef}
					presets={presets}
					showToday={showToday && !todayDisabled}
					todayLabel={todayLabel}
					weekStartsOn={weekStartsOn}
					minDate={minDate}
					maxDate={maxDate}
					disabledDate={disabledDate}
					renderExtraFooter={renderExtraFooter}
					classNames={classNames}
					onSelect={pick}
					onPreset={(next) => applyPreset(next)}
					onToday={() => pick(todayDate)}
					onPanelChange={onPanelChange}
					onDismissFocus={() => {
						restore();
						changeOpen(false);
					}}
				/>
			</PopoverRoot>
		</>
	);
}

export function DateRangePicker({
	value,
	defaultValue,
	onChange,
	onCalendarChange,
	picker = 'date',
	format,
	size = 'md',
	startPlaceholder = 'Start date',
	endPlaceholder = 'End date',
	separator,
	disabled = false,
	clearable = false,
	clearLabel = 'Clear',
	invalid = false,
	required = false,
	name,
	id,
	ariaLabel,
	minDate,
	maxDate,
	disabledDate,
	weekStartsOn = 0,
	open: openProp,
	defaultOpen = false,
	onOpenChange,
	onPanelChange,
	presets,
	renderExtraFooter,
	className,
	classNames,
}: DateRangePickerProps) {
	const triggerRef = useRef<HTMLDivElement>(null);
	const panelRef = useRef<DatePanelHandle>(null);
	const focusOnOpen = useRef(false);
	const [localOpen, setLocalOpen] = useState(defaultOpen);
	const open = openProp ?? localOpen;
	const [held, setHeld] = useState<DateRange | null>(defaultValue ?? null);
	const selected = value === undefined ? held : value;
	const [pending, setPending] = useState<Date | null>(null);
	const [drafts, setDrafts] = useState<[DateParts, DateParts]>(() => [
		partsOf(selected?.[0]),
		partsOf(selected?.[1]),
	]);
	const seen = useRef(rangeKey({ start: selected?.[0], end: selected?.[1] }));
	const key = rangeKey({ start: selected?.[0], end: selected?.[1] });
	if (key !== seen.current) {
		seen.current = key;
		setDrafts([partsOf(selected?.[0]), partsOf(selected?.[1])]);
		setPending(null);
	}

	const formatValue = format ?? defaultFormat[picker];
	const label = ariaLabel ?? 'Select date range';
	const todayDate = startOfDay(new Date());

	const restore = (): void => {
		triggerRef.current?.querySelector<HTMLElement>('[data-slot="date-picker-segment"]')?.focus();
	};

	const changeOpen = (next: boolean): void => {
		if (disabled || next === open) return;
		if (openProp === undefined) setLocalOpen(next);
		if (!next) {
			focusOnOpen.current = false;
			setPending(null);
			setDrafts([partsOf(selected?.[0]), partsOf(selected?.[1])]);
		}
		onOpenChange?.(next);
	};

	useEffect(() => {
		if (!open || !focusOnOpen.current) return;
		focusOnOpen.current = false;
		panelRef.current?.focus();
	}, [open]);

	const commit = (next: DateRange | null): void => {
		if (value === undefined) setHeld(next);
		onChange?.(next);
	};

	const changeSide = ({
		side,
		parts,
		apply,
	}: {
		side: 0 | 1;
		parts: DateParts;
		apply: boolean;
	}): void => {
		const next: [DateParts, DateParts] = side === 0 ? [parts, drafts[1]] : [drafts[0], parts];
		setDrafts(next);

		const start = dateFromParts({ parts: next[0], picker });
		const end = dateFromParts({ parts: next[1], picker });

		if (side === 0 && pending !== null) setPending(start);
		if (!apply) return;

		if (start !== null && end !== null) {
			const [from, to] = orderRange({ start, end });
			commit([from, to]);
		} else if (isEmptyParts(next[0]) && isEmptyParts(next[1])) {
			commit(null);
		}
	};

	const pick = (date: Date): void => {
		if (pending === null) {
			setPending(date);
			setDrafts([partsOf(date), EMPTY_PARTS]);
			onCalendarChange?.([date, null]);
			return;
		}

		const [from, to] = orderRange({ start: pending, end: date });
		changeOpen(false);
		setPending(null);
		setDrafts([partsOf(from), partsOf(to)]);
		commit([from, to]);
		onCalendarChange?.([from, to]);
		restore();
	};

	const clear = (): void => {
		setPending(null);
		setDrafts([EMPTY_PARTS, EMPTY_PARTS]);
		commit(null);
	};

	const submit = (): void => {
		changeSide({ side: 0, parts: drafts[0], apply: true });
		if (open) {
			panelRef.current?.focus();
			return;
		}
		focusOnOpen.current = true;
		changeOpen(true);
	};

	const applyPreset = (next: Date | DateRange): void => {
		if (next instanceof Date) return;
		const [from, to] = orderRange({
			start: startOfDay(next[0] ?? todayDate),
			end: startOfDay(next[1] ?? next[0] ?? todayDate),
		});
		changeOpen(false);
		setPending(null);
		setDrafts([partsOf(from), partsOf(to)]);
		commit([from, to]);
		restore();
	};

	const displayStart = pending ?? selected?.[0] ?? null;
	const displayEnd = pending === null ? (selected?.[1] ?? null) : null;
	const startHidden = formatDate({ date: displayStart, format: formatValue });
	const endHidden = formatDate({ date: displayEnd, format: formatValue });

	return (
		<>
			{name !== undefined && (
				<>
					<input
						type="hidden"
						name={name}
						value={startHidden}
						disabled={disabled}
						required={required}
					/>
					<input
						type="hidden"
						name={name}
						value={endHidden}
						disabled={disabled}
						required={required}
					/>
				</>
			)}
			<PopoverRoot open={open} onOpenChange={changeOpen}>
				<TriggerChrome
					size={size}
					disabled={disabled}
					invalid={invalid}
					id={id}
					clearable={clearable}
					filled={displayStart !== null || displayEnd !== null}
					clearLabel={clearLabel}
					label={label}
					triggerRef={triggerRef}
					className={className}
					classNames={classNames}
					onOpen={() => changeOpen(true)}
					onClear={clear}
				>
					<RangeFields
						start={drafts[0]}
						end={drafts[1]}
						format={formatValue}
						startPlaceholder={startPlaceholder}
						endPlaceholder={endPlaceholder}
						separator={separator}
						ariaLabel={label}
						disabled={disabled}
						className={cn('flex-1', classNames?.fields)}
						separatorClassName={classNames?.separator}
						onStartChange={({ parts, commit }) => changeSide({ side: 0, parts, apply: commit })}
						onEndChange={({ parts, commit }) => changeSide({ side: 1, parts, apply: commit })}
						onOpen={() => changeOpen(true)}
						onSubmit={submit}
					/>
				</TriggerChrome>
				<DatePanel
					ref={panelRef}
					picker={picker}
					format={formatValue}
					range
					start={displayStart}
					end={displayEnd}
					pending={pending !== null}
					syncKey={key}
					ariaLabel={label}
					anchor={triggerRef}
					presets={presets}
					weekStartsOn={weekStartsOn}
					minDate={minDate}
					maxDate={maxDate}
					disabledDate={disabledDate}
					renderExtraFooter={renderExtraFooter}
					classNames={classNames}
					onSelect={pick}
					onPreset={(next) => applyPreset(next)}
					onToday={() => pick(todayDate)}
					onPanelChange={onPanelChange}
					onDismissFocus={() => {
						restore();
						changeOpen(false);
					}}
				/>
			</PopoverRoot>
		</>
	);
}
