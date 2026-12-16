import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';
import type { Demo } from './registry';
import { elementId } from './scenarios';

const rooms = {
	compact: 'h-36',
	regular: 'h-48',
	tall: 'h-64',
	xtall: 'h-88',
} as const;

export const Tile = ({ name, demo }: { name: string; demo: Demo }) => (
	<article
		data-slot="overview-card"
		id={elementId({ name, scenario: 0 })}
		className="mb-4 break-inside-avoid rounded-xl border bg-card [--surface:var(--card)]"
	>
		<Link
			to={`/design/components/${name}`}
			className="flex items-center justify-between gap-3 rounded-t-xl border-b border-border-soft px-4 py-3 text-sm font-medium hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2"
		>
			<span className="wrap-anywhere">{name}</span>
			<ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
		</Link>
		<div className={cn('overflow-auto p-4 sm:p-5', rooms[demo.overview ?? 'regular'])}>
			<div className="flex min-h-full flex-wrap items-center-safe justify-center-safe gap-2">
				<demo.Stage props={demo.props} />
			</div>
		</div>
	</article>
);
