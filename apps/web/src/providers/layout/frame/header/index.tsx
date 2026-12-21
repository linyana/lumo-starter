import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type IPropsType = Omit<ComponentProps<'header'>, 'title'> & {
	breadcrumb?: ReactNode;
	title?: ReactNode;
	description?: ReactNode;
	actions?: ReactNode;
};

export function Header({
	breadcrumb,
	title,
	description,
	actions,
	className,
	children,
	...props
}: IPropsType) {
	return (
		<header
			data-slot="layout-header"
			className={cn(
				'sticky top-0 z-30 flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 text-[13px]',
				'border-b bg-layout-content px-5 py-3 md:rounded-t-xl',
				className,
			)}
			{...props}
		>
			{breadcrumb !== undefined && (
				<div data-slot="layout-header-breadcrumb" className="flex min-w-0 items-center">
					{breadcrumb}
				</div>
			)}
			{(title !== undefined || description !== undefined) && (
				<div data-slot="layout-header-text" className="flex min-w-0 flex-col gap-0.5">
					{title !== undefined && (
						<h1 className="truncate text-sm font-semibold tracking-tight text-foreground/70">
							{title}
						</h1>
					)}
					{description !== undefined && (
						<p className="truncate text-xs text-muted-foreground">{description}</p>
					)}
				</div>
			)}
			{children}
			{actions !== undefined && (
				<div data-slot="layout-header-actions" className="ms-auto flex shrink-0 items-center gap-2">
					{actions}
				</div>
			)}
		</header>
	);
}

export { LayoutHeaderContext, useLayoutHeader } from './context';
export type { LayoutHeaderContent } from './context';
