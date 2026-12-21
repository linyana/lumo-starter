import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type BreadcrumbListProps = ComponentProps<'ol'>;

export const BreadcrumbList = ({ className, ...props }: BreadcrumbListProps) => (
	<ol
		data-slot="breadcrumb-list"
		className={cn(
			'flex flex-wrap items-center gap-1.5 wrap-break-word',
			"[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='stroke-'])]:stroke-[1.85]",
			className,
		)}
		{...props}
	/>
);
