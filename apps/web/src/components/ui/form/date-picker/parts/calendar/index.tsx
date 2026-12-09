import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import {
	addDays,
	addMonths,
	addYears,
	dateKey,
	decadeLabel,
	decadeStart,
	isSameDay,
	isSameMonth,
	isSameYear,
	monthCells,
	monthGrid,
	monthName,
	monthTitle,
	startOfDay,
	startOfMonth,
	startOfYear,
	unitKey,
	weekdayNames,
	yearCells,
	type Picker,
} from '../../date';

export type CalendarMode = Picker;

export type CalendarSelection =
	| { kind: 'single'; value: Date | null }
	| { kind: 'range'; start: Date | null; end: Date | null; preview: boolean };

export type DateCalendarProps = {
	view: Date;
	mode: CalendarMode;
	picker: Picker;
	selection: CalendarSelection;
	weekStartsOn: number;
	minDate?: Date;
	maxDate?: Date;
	disabledDate?: (date: Date) => boolean;
	onViewChange: (view: Date) => void;
	onModeChange: (mode: CalendarMode) => void;
	onSelect: (date: Date) => void;
	onHover: (date: Date | null) => void;
	className?: string;
	classNames?: Partial<Record<'header' | 'grid' | 'cell', string>>;
};

type Cell = { date: Date; key: string };

const COLUMNS: Record<CalendarMode, number> = { date: 7, month: 3, year: 4 };

const navLabel = (mode: CalendarMode, direction: 'previous' | 'next'): string =>
	mode === 'date'
		? `${direction} month`
		: mode === 'month'
			? `${direction} year`
			: `${direction} decade`;

export function DateCalendar({
	view,
	mode,
	picker,
	selection,
	weekStartsOn,
	minDate,
	maxDate,
	disabledDate,
	onViewChange,
	onModeChange,
	onSelect,
	onHover,
	className,
	classNames,
}: DateCalendarProps) {
	const todayDate = useMemo(() => startOfDay(new Date()), []);
	const grid = useRef<HTMLDivElement>(null);
	const jumping = useRef(false);
	const modeFocus = useRef(false);

	const initialFocus = (): Date => {
		if (selection.kind === 'single') return selection.value ?? todayDate;
		return selection.start ?? todayDate;
	};

	const [focusDate, setFocusDate] = useState(initialFocus);

	const inView = (date: Date): boolean => {
		if (mode === 'date') return isSameMonth({ left: date, right: view });
		if (mode === 'month') return isSameYear({ left: date, right: view });
		return decadeStart(date) === decadeStart(view);
	};

	useEffect(() => {
		if (!inView(focusDate)) setFocusDate(view);
	}, [view, mode]);

	const cells = useMemo<Cell[]>(() => {
		const dates =
			mode === 'date'
				? monthGrid({ view, weekStartsOn })
				: mode === 'month'
					? monthCells({ view })
					: yearCells({ view });
		return dates.map((date) => ({ date, key: unitKey({ date, mode }) }));
	}, [mode, view, weekStartsOn]);

	const todayKey = mode === 'date' ? dateKey(new Date()) : '';
	const selectedKeys = useMemo(() => {
		if (selection.kind === 'single') {
			const key = unitKey({ date: selection.value, mode });
			return { start: key, end: '', single: key, preview: false };
		}
		return {
			start: unitKey({ date: selection.start, mode }),
			end: unitKey({ date: selection.end, mode }),
			single: '',
			preview: selection.preview,
		};
	}, [mode, selection]);

	const isDisabled = (date: Date): boolean => {
		const key = unitKey({ date, mode });
		const minimum = unitKey({ date: minDate, mode });
		const maximum = unitKey({ date: maxDate, mode });
		if (minimum !== '' && key < minimum) return true;
		if (maximum !== '' && key > maximum) return true;
		return disabledDate?.(date) === true;
	};

	const focusCell = (date: Date): void => {
		jumping.current = true;
		setFocusDate(date);
		if (!inView(date)) onViewChange(mode === 'date' ? startOfMonth(date) : startOfYear(date));
	};

	useEffect(() => {
		if (!jumping.current) return;
		const cell = grid.current?.querySelector<HTMLElement>(
			`[data-date="${unitKey({ date: focusDate, mode })}"]`,
		);
		if (cell === null || cell === undefined) return;
		jumping.current = false;
		cell.focus();
	}, [focusDate, mode, view]);

	useEffect(() => {
		if (!modeFocus.current) return;
		const cell = grid.current?.querySelector<HTMLElement>('[data-date-focus]');
		if (cell === null || cell === undefined) return;
		modeFocus.current = false;
		cell.focus();
	}, [mode, view, focusDate]);

	const changeMode = (next: CalendarMode): void => {
		modeFocus.current = true;
		onModeChange(next);
	};

	const select = (date: Date): void => {
		if (isDisabled(date)) return;

		if (mode === picker) {
			onSelect(mode === 'date' ? date : mode === 'month' ? startOfMonth(date) : startOfYear(date));
			return;
		}

		if (mode === 'year') {
			setFocusDate(date);
			onViewChange(startOfYear(date));
			changeMode('month');
			return;
		}

		setFocusDate(date);
		onViewChange(startOfMonth(date));
		changeMode('date');
	};

	const shift = (step: number): void => {
		if (mode === 'date') onViewChange(addMonths({ date: view, months: step }));
		else if (mode === 'month') onViewChange(addYears({ date: view, years: step }));
		else onViewChange(addYears({ date: view, years: step * 10 }));
	};

	const handleCellKeyDown =
		(date: Date) =>
		(event: React.KeyboardEvent<HTMLButtonElement>): void => {
			const columns = COLUMNS[mode];
			const day = (amount: number): Date =>
				mode === 'date'
					? addDays({ date, days: amount })
					: mode === 'month'
						? addMonths({ date, months: amount })
						: addYears({ date, years: amount });

			switch (event.key) {
				case 'ArrowLeft':
					event.preventDefault();
					focusCell(day(-1));
					return;
				case 'ArrowRight':
					event.preventDefault();
					focusCell(day(1));
					return;
				case 'ArrowUp':
					event.preventDefault();
					focusCell(mode === 'date' ? day(-7) : day(-columns));
					return;
				case 'ArrowDown':
					event.preventDefault();
					focusCell(mode === 'date' ? day(7) : day(columns));
					return;
				case 'PageUp':
					event.preventDefault();
					focusCell(
						mode === 'date'
							? addMonths({ date, months: -1 })
							: mode === 'month'
								? addYears({ date, years: -1 })
								: addYears({ date, years: -10 }),
					);
					return;
				case 'PageDown':
					event.preventDefault();
					focusCell(
						mode === 'date'
							? addMonths({ date, months: 1 })
							: mode === 'month'
								? addYears({ date, years: 1 })
								: addYears({ date, years: 10 }),
					);
					return;
				case 'Home':
					event.preventDefault();
					focusCell(
						mode === 'date'
							? addDays({ date, days: -((date.getDay() - weekStartsOn + 7) % 7) })
							: mode === 'month'
								? new Date(date.getFullYear(), 0, 1)
								: new Date(decadeStart(date), 0, 1),
					);
					return;
				case 'End':
					event.preventDefault();
					focusCell(
						mode === 'date'
							? addDays({
									date,
									days: 6 - ((date.getDay() - weekStartsOn + 7) % 7),
								})
							: mode === 'month'
								? new Date(date.getFullYear(), 11, 1)
								: new Date(decadeStart(date) + 11, 0, 1),
					);
					return;
				case 'Enter':
				case ' ':
					event.preventDefault();
					select(date);
					return;
				default:
					return;
			}
		};

	const cellText = (date: Date): string => {
		if (mode === 'date') return String(date.getDate());
		if (mode === 'month') return monthName({ month: date.getMonth() + 1, short: true });
		return String(date.getFullYear());
	};

	const cellLabel = (date: Date): string => {
		if (mode === 'date') {
			return `${monthName({ month: date.getMonth() + 1, short: false })} ${date.getDate()}, ${date.getFullYear()}`;
		}
		if (mode === 'month') {
			return `${monthName({ month: date.getMonth() + 1, short: false })} ${date.getFullYear()}`;
		}
		return String(date.getFullYear());
	};

	const hasRange = selectedKeys.start !== '' && selectedKeys.end !== '';
	const title =
		mode === 'date' ? monthTitle(view) : mode === 'month' ? String(view.getFullYear()) : '';

	const header = (
		<div className={cn('flex items-center justify-between gap-1 pb-2', classNames?.header)}>
			<button
				type="button"
				aria-label={navLabel(mode, 'previous')}
				onClick={() => shift(-1)}
				className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-(--duration-state) hover:bg-accent hover:text-accent-foreground"
			>
				<ChevronLeft aria-hidden="true" className="size-4" />
			</button>
			<div className="flex items-center gap-0.5 text-sm font-medium">
				{title === '' ? (
					<span className="px-1.5 tabular-nums">{decadeLabel(view)}</span>
				) : (
					<>
						{mode === 'date' && (
							<button
								type="button"
								onClick={() => changeMode('month')}
								className="rounded-md px-1.5 py-1 transition-colors duration-(--duration-state) hover:bg-accent hover:text-accent-foreground"
							>
								{monthName({ month: view.getMonth() + 1, short: false })}
							</button>
						)}
						<button
							type="button"
							onClick={() => changeMode('year')}
							className="rounded-md px-1.5 py-1 tabular-nums transition-colors duration-(--duration-state) hover:bg-accent hover:text-accent-foreground"
						>
							{view.getFullYear()}
						</button>
					</>
				)}
			</div>
			<button
				type="button"
				aria-label={navLabel(mode, 'next')}
				onClick={() => shift(1)}
				className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-(--duration-state) hover:bg-accent hover:text-accent-foreground"
			>
				<ChevronRight aria-hidden="true" className="size-4" />
			</button>
		</div>
	);

	const weekdays = weekdayNames(weekStartsOn);
	const rowCount = mode === 'date' ? 6 : Math.ceil(cells.length / COLUMNS[mode]);

	return (
		<div
			data-slot="date-picker-calendar"
			data-mode={mode}
			className={cn('flex w-63 flex-col', className)}
		>
			{header}
			<div
				ref={grid}
				role="grid"
				aria-label={
					mode === 'date'
						? monthTitle(view)
						: mode === 'month'
							? String(view.getFullYear())
							: decadeLabel(view)
				}
				onPointerLeave={() => onHover(null)}
				className={cn(
					'grid',
					mode === 'date'
						? 'grid-cols-7'
						: mode === 'month'
							? 'grid-cols-3 gap-1'
							: 'grid-cols-4 gap-1',
					classNames?.grid,
				)}
			>
				{mode === 'date' && (
					<div role="row" className="contents">
						{weekdays.map((weekday) => (
							<div
								key={weekday.long}
								role="columnheader"
								aria-label={weekday.long}
								className="flex h-8 items-center justify-center text-xs font-normal text-muted-foreground"
							>
								{weekday.short}
							</div>
						))}
					</div>
				)}
				{Array.from({ length: rowCount }, (_, row) => (
					<div key={row} role="row" className="contents">
						{cells.slice(row * COLUMNS[mode], (row + 1) * COLUMNS[mode]).map(({ date, key }) => {
							const isActive = unitKey({ date: focusDate, mode }) === key;
							const isSelected =
								selection.kind === 'single'
									? key === selectedKeys.single
									: key === selectedKeys.start || key === selectedKeys.end;
							const inRange = hasRange && key > selectedKeys.start && key < selectedKeys.end;
							const isStart = selection.kind === 'range' && key === selectedKeys.start;
							const isEnd = selection.kind === 'range' && key === selectedKeys.end;
							const disabled = isDisabled(date);
							const outside = mode === 'date' && !isSameMonth({ left: date, right: view });
							const isToday =
								mode === 'date' && key === todayKey && isSameDay({ left: date, right: todayDate });

							return (
								<div
									key={key}
									role="gridcell"
									aria-selected={isSelected}
									className={cn(
										'relative flex size-9 items-center justify-center',
										mode !== 'date' && 'w-full',
										hasRange && isStart && 'rounded-s-md bg-accent',
										hasRange && isEnd && 'rounded-e-md bg-accent',
										inRange && 'bg-accent',
										inRange && selectedKeys.preview && 'bg-accent/60',
									)}
								>
									<button
										type="button"
										data-date={key}
										data-date-focus={isActive || undefined}
										tabIndex={isActive ? 0 : -1}
										aria-label={cellLabel(date)}
										aria-current={isToday ? 'date' : undefined}
										aria-disabled={disabled || undefined}
										onClick={() => select(date)}
										onPointerEnter={() => onHover(date)}
										onKeyDown={handleCellKeyDown(date)}
										className={cn(
											'flex size-8 items-center justify-center rounded-md text-sm font-normal tabular-nums',
											'transition-colors duration-(--duration-state) outline-none',
											'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-popover',
											mode !== 'date' && 'w-full',
											outside ? 'text-muted-foreground/60' : 'text-foreground',
											!isSelected &&
												!inRange &&
												!disabled &&
												'hover:bg-accent hover:text-accent-foreground',
											isToday &&
												!isSelected &&
												'font-medium text-primary ring-1 ring-primary/40 ring-inset',
											isSelected && 'bg-primary text-primary-foreground hover:bg-primary',
											isStart && hasRange && 'rounded-e-none',
											isEnd && hasRange && 'rounded-s-none',
											disabled &&
												'pointer-events-none text-muted-foreground/40 line-through decoration-transparent',
											classNames?.cell,
										)}
									>
										{cellText(date)}
									</button>
								</div>
							);
						})}
					</div>
				))}
			</div>
		</div>
	);
}
