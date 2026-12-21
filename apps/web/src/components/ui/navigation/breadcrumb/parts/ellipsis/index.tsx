import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type BreadcrumbEllipsisProps = ComponentProps<'span'>;

const EllipsisMark = () => (
	<svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
		<circle cx="4" cy="10" r="1.5" />
		<circle cx="10" cy="10" r="1.5" />
		<circle cx="16" cy="10" r="1.5" />
	</svg>
);

export const BreadcrumbEllipsis = ({ className, children, ...props }: BreadcrumbEllipsisProps) => (
	<span
		data-slot="breadcrumb-ellipsis"
		role="presentation"
		aria-hidden="true"
		className={cn('inline-flex items-center justify-center [&_svg]:size-4.5!', className)}
		{...props}
	>
		{children ?? <EllipsisMark />}
	</span>
);
