import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type BreadcrumbRootProps = ComponentProps<'nav'>;

export const BreadcrumbRoot = ({ className, ...props }: BreadcrumbRootProps) => (
	<nav
		data-slot="breadcrumb"
		aria-label="breadcrumb"
		className={cn('w-fit text-sm font-medium text-muted-foreground/95', className)}
		{...props}
	/>
);
