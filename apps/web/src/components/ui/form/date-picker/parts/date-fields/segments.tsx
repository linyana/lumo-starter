import { useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import {
	dateFromParts,
	formatToken,
	isEmptyParts,
	monthName,
	parseFormat,
	padding2,
	segmentBounds,
	tokenPlaceholder,
	tokenType,
	withPart,
	type DateParts,
	type FormatToken,
	type SegmentType,
} from '../../date';

type SegmentItem = {
	kind: 'segment';
	token: FormatToken;
	type: SegmentType | 'weekday';
	index: number;
};

type Item = { kind: 'literal'; text: string } | SegmentItem;

export type DateSegmentsProps = {
	parts: DateParts;
	format: string;
	placeholder?: string;
	ariaLabel: string;
	disabled?: boolean;
	className?: string;
	segmentClassName?: string;
	onPartsChange: (change: { parts: DateParts; commit: boolean }) => void;
	onOpen: () => void;
	onSubmit: () => void;
};

const editable = (item: Item): item is SegmentItem & { type: SegmentType } =>
	item.kind === 'segment' && item.type !== 'weekday';

const MONTH_NAMES = [
	'january',
	'february',
	'march',
	'april',
	'may',
	'june',
	'july',
	'august',
	'september',
	'october',
	'november',
	'december',
];

export function DateSegments({
	parts,
	format,
	placeholder,
	ariaLabel,
	disabled = false,
	className,
	segmentClassName,
	onPartsChange,
	onOpen,
	onSubmit,
}: DateSegmentsProps) {
	const segments = useRef(new Map<number, HTMLSpanElement>());
	const typed = useRef(new Map<number, number>());
	const [focused, setFocused] = useState(false);

	const items = useMemo(() => {
		let index = 0;
		return parseFormat(format).map<Item>((node) => {
			if (node.kind === 'literal') return node;

			const type = tokenType(node.token);
			if (type === 'weekday') return { kind: 'segment', token: node.token, type, index: -1 };

			const item: SegmentItem = { kind: 'segment', token: node.token, type, index };
			index += 1;
			return item;
		});
	}, [format]);

	const count = items.filter(editable).length;
	const showPlaceholder = isEmptyParts(parts) && !focused && placeholder !== undefined && !disabled;

	const focusSegment = (index: number): void => {
		typed.current.delete(index);
		segments.current.get(index)?.focus();
	};

	const nextSegment = (index: number): void => {
		if (index < count - 1) focusSegment(index + 1);
	};

	const update = ({
		type,
		value,
		commit = true,
	}: {
		type: SegmentType;
		value: number | null;
		commit?: boolean;
	}): void => {
		onPartsChange({ parts: withPart({ parts, type, value }), commit });
	};

	const textOf = (item: SegmentItem): string => {
		if (item.type === 'weekday') {
			const date = dateFromParts({ parts, picker: 'date' });
			return date === null
				? tokenPlaceholder[item.token]
				: formatToken({ token: item.token, date });
		}

		const value = parts[item.type];
		if (value === null) return tokenPlaceholder[item.token];
		if (item.token === 'MMMM' || item.token === 'MMM') {
			return monthName({ month: value, short: item.token === 'MMM' });
		}
		if (item.token === 'MM' || item.token === 'DD') return padding2(value);
		if (item.token === 'YY') return padding2(value % 100);
		return String(value);
	};

	const valueTextOf = (item: SegmentItem): string => {
		if (item.type === 'weekday') return textOf(item);

		const value = parts[item.type];
		if (value === null) return 'Empty';
		if (item.type === 'month') return monthName({ month: value, short: false });
		return String(value);
	};

	const typeDigit = ({ item, digit }: { item: SegmentItem; digit: number }): void => {
		if (item.type === 'weekday') return;

		const bounds = segmentBounds({ type: item.type, parts });
		const current = parts[item.type];
		const typedCount = typed.current.get(item.index) ?? 0;
		const tentative = typedCount === 0 || current === null ? digit : current * 10 + digit;
		const next = Math.min(
			bounds.max,
			Math.max(bounds.min, tentative > bounds.max ? digit : tentative),
		);

		typed.current.set(item.index, typedCount + 1);

		const maxDigits = item.type === 'year' ? 4 : 2;
		const finished = typedCount + 1 >= maxDigits || next * 10 > bounds.max;
		update({ type: item.type, value: next, commit: finished });
		if (finished) nextSegment(item.index);
	};

	const typeMonthLetter = ({ item, letter }: { item: SegmentItem; letter: string }): void => {
		const current = parts.month ?? 0;
		const needle = letter.toLowerCase();

		for (let step = 1; step <= 12; step++) {
			const month = ((current + step - 1) % 12) + 1;
			if (MONTH_NAMES[month - 1]?.startsWith(needle) === true) {
				typed.current.delete(item.index);
				update({ type: 'month', value: month });
				return;
			}
		}
	};

	const step = ({ item, delta }: { item: SegmentItem; delta: number }): void => {
		if (item.type === 'weekday') return;

		const bounds = segmentBounds({ type: item.type, parts });
		const current = parts[item.type];
		const next = current === null ? (delta > 0 ? bounds.min : bounds.max) : current + delta;
		const wrapped = next > bounds.max ? bounds.min : next < bounds.min ? bounds.max : next;
		update({ type: item.type, value: wrapped });
	};

	const handleKeyDown =
		(item: SegmentItem) =>
		(event: React.KeyboardEvent<HTMLSpanElement>): void => {
			if (disabled || item.type === 'weekday') return;

			const { key } = event;

			if (/^[0-9]$/.test(key)) {
				event.preventDefault();
				event.stopPropagation();
				onOpen();
				typeDigit({ item, digit: Number(key) });
				return;
			}

			if (/^[-/.,\s]$/.test(key)) {
				event.preventDefault();
				event.stopPropagation();
				nextSegment(item.index);
				return;
			}

			switch (key) {
				case 'ArrowLeft':
					event.preventDefault();
					event.stopPropagation();
					if (item.index > 0) focusSegment(item.index - 1);
					return;
				case 'ArrowRight':
					event.preventDefault();
					event.stopPropagation();
					nextSegment(item.index);
					return;
				case 'Home':
					event.preventDefault();
					event.stopPropagation();
					focusSegment(0);
					return;
				case 'End':
					event.preventDefault();
					event.stopPropagation();
					focusSegment(count - 1);
					return;
				case 'ArrowUp':
					event.preventDefault();
					event.stopPropagation();
					typed.current.delete(item.index);
					step({ item, delta: 1 });
					return;
				case 'ArrowDown':
					event.preventDefault();
					event.stopPropagation();
					typed.current.delete(item.index);
					step({ item, delta: -1 });
					return;
				case 'Backspace':
				case 'Delete':
					event.preventDefault();
					event.stopPropagation();
					typed.current.delete(item.index);
					if (parts[item.type] === null && key === 'Backspace' && item.index > 0) {
						focusSegment(item.index - 1);
						return;
					}
					update({ type: item.type, value: null });
					return;
				case 'Enter':
					event.preventDefault();
					event.stopPropagation();
					onSubmit();
					return;
				default:
					break;
			}

			if ((item.token === 'MMM' || item.token === 'MMMM') && /^[a-zA-Z]$/.test(key)) {
				event.preventDefault();
				event.stopPropagation();
				onOpen();
				typeMonthLetter({ item, letter: key });
			}
		};

	const handleMouseDown = (event: MouseEvent<HTMLDivElement>): void => {
		if (disabled) return;

		const target = event.target as HTMLElement;
		if (target.closest('button, a, input, select, textarea')) return;
		if (target.closest('[data-slot="date-picker-segment"]')) return;

		event.preventDefault();
		const firstEmpty = items.find((item) => editable(item) && parts[item.type] === null);
		focusSegment(firstEmpty !== undefined && editable(firstEmpty) ? firstEmpty.index : 0);
	};

	const nodes: ReactNode[] = [];

	for (const [position, item] of items.entries()) {
		if (item.kind === 'literal') {
			nodes.push(
				<span key={`literal-${position}`} aria-hidden="true" className="whitespace-pre">
					{item.text}
				</span>,
			);
			continue;
		}

		if (item.type === 'weekday') {
			nodes.push(
				<span
					key={`weekday-${position}`}
					data-slot="date-picker-weekday"
					className={cn('whitespace-pre', item.index === -1 && segmentClassName)}
				>
					{textOf(item)}
				</span>,
			);
			continue;
		}

		const value = parts[item.type];
		const bounds = segmentBounds({ type: item.type, parts });

		nodes.push(
			<span
				key={`segment-${item.token}-${item.index}`}
				ref={(element) => {
					if (element === null) segments.current.delete(item.index);
					else segments.current.set(item.index, element);
				}}
				role="spinbutton"
				tabIndex={disabled ? undefined : 0}
				aria-label={item.type}
				aria-valuemin={bounds.min}
				aria-valuemax={bounds.max}
				aria-valuenow={value ?? undefined}
				aria-valuetext={valueTextOf(item)}
				aria-disabled={disabled || undefined}
				data-slot="date-picker-segment"
				onKeyDown={handleKeyDown(item)}
				onFocus={() => {
					typed.current.delete(item.index);
				}}
				className={cn(
					'inline-block rounded px-0.5 tabular-nums whitespace-pre outline-none',
					'focus:bg-accent focus:text-accent-foreground',
					value === null && 'text-muted-foreground',
					segmentClassName,
				)}
			>
				{textOf(item)}
			</span>,
		);
	}

	return (
		<div
			role="group"
			aria-label={ariaLabel}
			aria-disabled={disabled || undefined}
			data-slot="date-picker-fields"
			className={cn('flex min-w-0 items-center text-start', className)}
			onMouseDown={handleMouseDown}
			onFocusCapture={() => setFocused(true)}
			onBlurCapture={(event) => {
				const next = event.relatedTarget as Node | null;
				if (next !== null && event.currentTarget.contains(next)) return;
				setFocused(false);
				onPartsChange({ parts, commit: true });
			}}
		>
			{showPlaceholder ? (
				<span className="min-w-0 truncate text-muted-foreground">{placeholder}</span>
			) : (
				nodes
			)}
		</div>
	);
}
