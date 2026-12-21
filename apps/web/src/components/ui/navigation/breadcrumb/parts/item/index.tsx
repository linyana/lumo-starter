import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type BreadcrumbItemProps = ComponentProps<'li'>;

export const BreadcrumbItem = ({ className, ...props }: BreadcrumbItemProps) => (
	<li
		data-slot="breadcrumb-item"
		className={cn(
			"inline-flex items-center gap-1.5 [&_svg:not([class*='size-'])]:size-4",
			className,
		)}
		{...props}
	/>
);
