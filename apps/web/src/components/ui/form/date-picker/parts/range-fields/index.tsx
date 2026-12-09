import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { DateParts } from '../../date';
import { DateSegments } from '../date-fields/segments';

export type RangeFieldsProps = {
	start: DateParts;
	end: DateParts;
	format: string;
	startPlaceholder?: string;
	endPlaceholder?: string;
	separator?: ReactNode;
	ariaLabel: string;
	disabled?: boolean;
	className?: string;
	segmentClassName?: string;
	separatorClassName?: string;
	onStartChange: (change: { parts: DateParts; commit: boolean }) => void;
	onEndChange: (change: { parts: DateParts; commit: boolean }) => void;
	onOpen: () => void;
	onSubmit: () => void;
};

export function RangeFields({
	start,
	end,
	format,
	startPlaceholder,
	endPlaceholder,
	separator,
	ariaLabel,
	disabled = false,
	className,
	segmentClassName,
	separatorClassName,
	onStartChange,
	onEndChange,
	onOpen,
	onSubmit,
}: RangeFieldsProps) {
	return (
		<div
			data-slot="date-picker-range-fields"
			className={cn('flex min-w-0 items-center gap-1.5', className)}
		>
			<DateSegments
				parts={start}
				format={format}
				placeholder={startPlaceholder}
				ariaLabel={`${ariaLabel} start`}
				disabled={disabled}
				segmentClassName={segmentClassName}
				onPartsChange={onStartChange}
				onOpen={onOpen}
				onSubmit={onSubmit}
			/>
			<span aria-hidden="true" className={cn('shrink-0 text-muted-foreground', separatorClassName)}>
				{separator ?? '–'}
			</span>
			<DateSegments
				parts={end}
				format={format}
				placeholder={endPlaceholder}
				ariaLabel={`${ariaLabel} end`}
				disabled={disabled}
				segmentClassName={segmentClassName}
				onPartsChange={onEndChange}
				onOpen={onOpen}
				onSubmit={onSubmit}
			/>
		</div>
	);
}
