import { JUMP_STEP, pageList } from '@/components/ui/data/pagination/pages';
import { cn } from '@/lib/utils';
import { usePagination } from '../context';
import { PaginationEllipsis } from '../ellipsis';
import { PaginationPage } from '../page';

export type PaginationPagesProps = {
	siblings?: number;
	className?: string;
};

export function PaginationPages({ siblings = 1, className }: PaginationPagesProps) {
	const state = usePagination('PaginationPages');

	return (
		<span
			data-slot="pagination-pages"
			className={cn('flex shrink-0 items-center gap-1', className)}
		>
			{pageList({ page: state.page, count: state.pageCount, siblings }).map(
				({ key, value, direction, compact }) =>
					value === undefined ? (
						<PaginationEllipsis
							key={key}
							direction={direction}
							onJump={() => state.go(state.page + (direction === 'prev' ? -JUMP_STEP : JUMP_STEP))}
						/>
					) : (
						<PaginationPage
							key={key}
							value={value}
							className={compact ? '@max-sm:hidden' : undefined}
						/>
					),
			)}
		</span>
	);
}
