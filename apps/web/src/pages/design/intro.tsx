import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

export function DesignIntro({
	title,
	description,
	parent,
	children,
}: {
	title: string;
	description?: ReactNode;
	parent?: { label: string; href: string };
	children?: ReactNode;
}) {
	return (
		<div className="space-y-2">
			{parent !== undefined && (
				<Link
					to={parent.href}
					className="inline-flex items-center gap-1 rounded-sm text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
				>
					<ArrowLeft aria-hidden="true" className="size-3 rtl:rotate-180" />
					{parent.label}
				</Link>
			)}
			<div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
				<div className="min-w-0 space-y-1.5">
					<h1 className="text-2xl leading-tight font-semibold tracking-tight wrap-anywhere @lg:text-3xl">
						{title}
					</h1>
					{description !== undefined && (
						<p className="max-w-[64ch] text-sm leading-relaxed wrap-anywhere text-muted-foreground">
							{description}
						</p>
					)}
				</div>
				{children}
			</div>
		</div>
	);
}
