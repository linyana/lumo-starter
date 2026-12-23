import { cn } from '@/lib/utils';
import { checkerboard } from '../../checkerboard';

export function Swatch({ color, className }: { color: string; className?: string }) {
	return (
		<span
			aria-hidden="true"
			className={cn('relative block shrink-0 overflow-hidden rounded-sm', checkerboard, className)}
		>
			<span
				className="absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/10 dark:ring-white/15"
				style={{ backgroundColor: color }}
			/>
		</span>
	);
}
