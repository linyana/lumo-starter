import type { VariantProps } from 'tailwind-variants';
import { cn } from '@/lib/utils';
import type { PageProps } from '@/components/page/types';
import { pageVariants } from './variants';

export type PageWidth = NonNullable<VariantProps<typeof pageVariants>['width']>;

export type { PageProps, PageSlots } from '@/components/page/types';

export const Page = ({
	width = 'full',
	breadcrumb,
	title,
	description,
	actions,
	children,
	className,
	classNames,
}: PageProps) => {
	const slots = pageVariants({ width });
	const heading = title !== undefined || description !== undefined;

	return (
		<div
			data-slot="page"
			data-width={width}
			className={cn(slots.root(), classNames?.root, className)}
		>
			{(heading || actions !== undefined) && (
				<header data-slot="page-header" className={cn(slots.header(), classNames?.header)}>
					{breadcrumb !== undefined && (
						<div
							data-slot="page-breadcrumb"
							className={cn('w-full', slots.breadcrumb(), classNames?.breadcrumb)}
						>
							{breadcrumb}
						</div>
					)}
					{heading && (
						<div data-slot="page-heading" className={cn(slots.heading(), classNames?.heading)}>
							{title !== undefined && (
								<h1 className={cn(slots.title(), classNames?.title)}>{title}</h1>
							)}
							{description !== undefined && (
								<p className={cn(slots.description(), classNames?.description)}>{description}</p>
							)}
						</div>
					)}
					{actions !== undefined && (
						<div data-slot="page-actions" className={cn(slots.actions(), classNames?.actions)}>
							{actions}
						</div>
					)}
				</header>
			)}
			{children}
		</div>
	);
};
