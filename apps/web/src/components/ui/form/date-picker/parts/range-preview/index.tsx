import { cn } from '@/lib/utils';
import { formatDate } from '../../date';

export type RangePreviewProps = {
	start: Date | null;
	end: Date | null;
	format: string;
	className?: string;
};

export function RangePreview({ start, end, format, className }: RangePreviewProps) {
	if (start === null && end === null) return null;

	return (
		<p
			data-slot="date-picker-range-preview"
			className={cn('text-xs text-muted-foreground tabular-nums', className)}
		>
			{formatDate({ date: start, format }) || '…'}
			<span aria-hidden="true"> – </span>
			{formatDate({ date: end, format }) || '…'}
		</p>
	);
}
