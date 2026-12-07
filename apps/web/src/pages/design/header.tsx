import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ResetOverrides } from './tokens/reset-button';

export type DesignHeaderProps = {
	title: ReactNode;
	description?: ReactNode;
	actions?: ReactNode;
	parent?: { label: string; href: string };
};

export function DesignHeader({ title, description, actions, parent }: DesignHeaderProps) {
	return (
		<header
			data-slot="layout-header"
			className="@container shrink-0 border-b bg-background px-6 pt-4 pb-5"
		>
			<div className="mb-2.5 flex items-center gap-2 text-xs font-medium text-muted-foreground">
				<span
					aria-hidden="true"
					className="grid size-4 shrink-0 grid-cols-2 grid-rows-2 gap-0.5 rounded-[4px] border p-0.5"
				>
					<span className="row-span-2 rounded-[1px] bg-info" />
					<span className="rounded-[1px] bg-foreground/70" />
					<span className="rounded-[1px] bg-muted" />
				</span>
				<span>Design system</span>
				{parent !== undefined && (
					<nav aria-label="Parent page" className="flex items-center gap-2">
						<ChevronRight aria-hidden="true" className="size-3 rtl:rotate-180" />
						<Link
							to={parent.href}
							className="rounded-sm hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
						>
							{parent.label}
						</Link>
					</nav>
				)}
			</div>
			<div className="grid gap-3 @3xl:grid-cols-[minmax(0,1fr)_auto] @3xl:items-end @3xl:gap-x-8">
				<div className="min-w-0">
					<h1 className="text-2xl leading-tight font-semibold tracking-tight wrap-anywhere @lg:text-3xl">
						{title}
					</h1>
					{description !== undefined && (
						<p className="mt-1.5 max-w-[64ch] text-sm leading-relaxed wrap-anywhere text-muted-foreground">
							{description}
						</p>
					)}
				</div>
				<div className="flex min-w-0 flex-wrap items-center gap-2 empty:hidden @3xl:justify-end">
					{actions}
					<ResetOverrides />
				</div>
			</div>
		</header>
	);
}
