import {
	useEffect,
	useImperativeHandle,
	useRef,
	useState,
	type ReactNode,
	type Ref,
	type RefObject,
} from 'react';
import {
	PopoverPopup,
	PopoverPortal,
	PopoverPositioner,
} from '@/components/ui/overlay/popover/parts';
import { cn } from '@/lib/utils';
import { anchorFor, orderRange, shiftView, today, type Picker } from '../../date';
import { DateCalendar, type CalendarMode, type CalendarSelection } from '../calendar';
import { RangePreview } from '../range-preview';

export type DatePanelPreset = {
	label: ReactNode;
	value: Date | [Date | null, Date | null];
};

export type DatePanelHandle = {
	focus: () => void;
};

type PanelState = { view: Date; mode: CalendarMode };

export type DatePanelProps = {
	picker: Picker;
	format: string;
	range: boolean;
	start: Date | null;
	end: Date | null;
	pending: boolean;
	syncKey: string;
	ariaLabel?: string;
	anchor?: RefObject<HTMLDivElement | null>;
	presets?: readonly DatePanelPreset[];
	showToday?: boolean;
	todayLabel?: string;
	weekStartsOn: number;
	minDate?: Date;
	maxDate?: Date;
	disabledDate?: (date: Date) => boolean;
	renderExtraFooter?: () => ReactNode;
	classNames?: {
		popup?: string;
		panel?: string;
		header?: string;
		grid?: string;
		cell?: string;
		footer?: string;
		presets?: string;
		preview?: string;
	};
	onSelect: (date: Date) => void;
	onPreset: (value: Date | [Date | null, Date | null]) => void;
	onToday: () => void;
	onPanelChange?: (date: Date) => void;
	onDismissFocus: () => void;
	ref?: Ref<DatePanelHandle>;
};

const initialPanels = ({
	range,
	picker,
	start,
	end,
}: {
	range: boolean;
	picker: Picker;
	start: Date | null;
	end: Date | null;
}): PanelState[] => {
	const anchor = anchorFor({ date: start ?? end ?? today(), picker });
	if (!range) return [{ view: anchor, mode: picker }];

	return [
		{ view: anchor, mode: picker },
		{ view: shiftView({ view: anchor, mode: picker, step: 1 }), mode: picker },
	];
};

export function DatePanel({
	picker,
	format,
	range,
	start,
	end,
	pending,
	syncKey,
	ariaLabel,
	anchor,
	presets,
	showToday = false,
	todayLabel = 'Today',
	weekStartsOn,
	minDate,
	maxDate,
	disabledDate,
	renderExtraFooter,
	classNames,
	onSelect,
	onPreset,
	onToday,
	onPanelChange,
	onDismissFocus,
	ref,
}: DatePanelProps) {
	const popupRef = useRef<HTMLDivElement>(null);
	const sync = useRef(syncKey);
	const granularity = useRef(picker);
	const [panels, setPanels] = useState<PanelState[]>(() =>
		initialPanels({ range, picker, start, end }),
	);
	const [hovered, setHovered] = useState<Date | null>(null);

	useEffect(() => {
		setHovered(null);
	}, [pending, syncKey]);

	useEffect(() => {
		if (syncKey === sync.current && picker === granularity.current) return;
		sync.current = syncKey;
		granularity.current = picker;
		setPanels(initialPanels({ range, picker, start, end }));
	}, [syncKey, range, picker, start, end]);

	useImperativeHandle(ref, () => ({
		focus: () => {
			popupRef.current?.querySelector<HTMLElement>('[data-date-focus]')?.focus();
		},
	}));

	const changeView = ({ index, view }: { index: number; view: Date }): void => {
		setPanels((current) => current.map((panel, at) => (at === index ? { ...panel, view } : panel)));
		if (index === 0) onPanelChange?.(view);
	};

	const changeMode = ({ index, mode }: { index: number; mode: CalendarMode }): void => {
		setPanels((current) => current.map((panel, at) => (at === index ? { ...panel, mode } : panel)));
		if (index === 0) {
			const view = panels[index]?.view;
			if (view !== undefined) onPanelChange?.(view);
		}
	};

	const selectionOf = (): CalendarSelection => {
		if (!range) return { kind: 'single', value: start };

		const previewEnd =
			pending && end === null && start !== null && hovered !== null ? hovered : null;
		const endDate = end ?? previewEnd;
		if (start !== null && endDate !== null) {
			const [from, to] = orderRange({ start, end: endDate });
			return { kind: 'range', start: from, end: to, preview: previewEnd !== null };
		}

		return { kind: 'range', start, end: endDate, preview: false };
	};

	const selection = selectionOf();
	const extra = renderExtraFooter?.();
	const showPreview = range && (start !== null || end !== null);

	return (
		<PopoverPortal>
			<PopoverPositioner align="start" sideOffset={6} anchor={anchor}>
				<PopoverPopup
					ref={popupRef}
					data-slot="date-picker-popup"
					aria-label={ariaLabel}
					initialFocus={(openType) =>
						openType === 'keyboard'
							? (popupRef.current?.querySelector<HTMLElement>('[data-date-focus]') ?? false)
							: false
					}
					finalFocus={false}
					onKeyDown={(event) => {
						if (event.key === 'Escape') onDismissFocus();
					}}
					className={cn(
						'max-w-none',
						'max-h-(--available-height) overflow-y-auto',
						'origin-(--transform-origin)',
						'data-ending-style:duration-(--duration-state) data-ending-style:ease-in',
						'motion-safe:data-ending-style:data-instant:transition-[opacity,scale]',
						'motion-reduce:transition-none',
						classNames?.popup,
					)}
				>
					<div className="flex">
						{presets !== undefined && presets.length > 0 && (
							<div
								role="group"
								aria-label="Presets"
								className={cn(
									'me-3 flex w-32 shrink-0 flex-col gap-1 border-e border-border pe-3',
									classNames?.presets,
								)}
							>
								{presets.map((preset, index) => (
									<button
										key={index}
										type="button"
										onClick={() => onPreset(preset.value)}
										className="rounded-md px-2 py-1.5 text-start text-sm transition-colors duration-(--duration-state) hover:bg-accent hover:text-accent-foreground"
									>
										{preset.label}
									</button>
								))}
							</div>
						)}
						<div className={cn('flex min-w-0 flex-col', classNames?.panel)}>
							<div className="flex gap-6">
								{panels.map((panel, index) => (
									<DateCalendar
										key={index}
										picker={picker}
										mode={panel.mode}
										view={panel.view}
										selection={selection}
										weekStartsOn={weekStartsOn}
										minDate={minDate}
										maxDate={maxDate}
										disabledDate={disabledDate}
										onSelect={onSelect}
										onHover={setHovered}
										onViewChange={(view) => changeView({ index, view })}
										onModeChange={(mode) => changeMode({ index, mode })}
										classNames={{
											header: classNames?.header,
											grid: classNames?.grid,
											cell: classNames?.cell,
										}}
									/>
								))}
							</div>
							{(showPreview || (showToday && !range) || extra !== undefined) && (
								<div
									className={cn(
										'mt-2 flex items-center justify-between gap-3 border-t border-border pt-2',
										classNames?.footer,
									)}
								>
									<div className="flex items-center gap-3">
										{showToday && !range && (
											<button
												type="button"
												onClick={onToday}
												className="rounded px-1 text-sm text-primary transition-colors duration-(--duration-state) hover:underline"
											>
												{todayLabel}
											</button>
										)}
										{showPreview && (
											<RangePreview
												start={start}
												end={end}
												format={format}
												className={classNames?.preview}
											/>
										)}
									</div>
									{extra}
								</div>
							)}
						</div>
					</div>
				</PopoverPopup>
			</PopoverPositioner>
		</PopoverPortal>
	);
}
