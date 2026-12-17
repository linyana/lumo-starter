import { ChevronDown, Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { ControlSpinner } from '@/components/ui/form/loading';
import { cn } from '@/lib/utils';

type Size = 'sm' | 'md' | 'lg';

const rowHeight: Record<Size, string> = { sm: 'h-6', md: 'h-7', lg: 'h-8' };

const fade = 'transition-opacity duration-(--duration-state)';

const reveal = cn(
	fade,
	'pointer-events-none opacity-0',
	'group-hover:pointer-events-auto group-hover:opacity-100',
	'pointer-coarse:pointer-events-auto pointer-coarse:opacity-100',
);

export type SelectTailProps = {
	size?: Size;
	open: boolean;
	searchable?: boolean;
	loading?: boolean;
	clear?: ReactNode;
	className?: string;
};

export function SelectTail({
	size = 'md',
	open,
	searchable = true,
	loading = false,
	clear,
	className,
}: SelectTailProps) {
	const clearable = clear !== undefined && clear !== null;

	return (
		<span
			className={cn(
				'relative flex w-5 shrink-0 items-center justify-center',
				rowHeight[size],
				className,
			)}
		>
			{loading ? (
				<ControlSpinner className="text-muted-foreground" />
			) : (
				<span
					className={cn(
						'flex items-center text-muted-foreground',
						fade,
						clearable && 'group-hover:opacity-0 pointer-coarse:opacity-0',
					)}
				>
					{open && searchable ? (
						<Search aria-hidden="true" className="size-4" />
					) : (
						<ChevronDown
							aria-hidden="true"
							className={cn(
								'size-4',
								'transition-transform duration-(--duration-state) ease-(--ease-overlay)',
								open && 'rotate-180',
							)}
						/>
					)}
				</span>
			)}
			{clearable && (
				<span className={cn('absolute inset-0 flex items-center justify-center', reveal)}>
					{clear}
				</span>
			)}
		</span>
	);
}
