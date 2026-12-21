import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type BreadcrumbSeparatorProps = ComponentProps<'li'>;

export const BreadcrumbSeparator = ({
	className,
	children,
	...props
}: BreadcrumbSeparatorProps) => (
	<li
		role="presentation"
		aria-hidden="true"
		data-slot="breadcrumb-separator"
		className={cn(
			'flex min-w-2.5 items-center justify-center text-center',
			"[&_svg:not([class*='size-'])]:size-3.5",
			className,
		)}
		{...props}
	>
		{children ?? '/'}
	</li>
);
