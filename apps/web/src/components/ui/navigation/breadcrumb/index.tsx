import { Fragment } from 'react';
import { cn } from '@/lib/utils';
import {
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbRoot,
	BreadcrumbSeparator,
} from './parts';
import type { BreadcrumbProps } from './types';

export type {
	BreadcrumbEntry,
	BreadcrumbProps,
	BreadcrumbSlots,
} from '@/components/ui/navigation/breadcrumb/types';
export {
	BreadcrumbEllipsis,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbRoot,
	BreadcrumbSeparator,
} from './parts';
export type {
	BreadcrumbEllipsisProps,
	BreadcrumbItemProps,
	BreadcrumbLinkProps,
	BreadcrumbListProps,
	BreadcrumbRootProps,
	BreadcrumbSeparatorProps,
} from './parts';

export const Breadcrumb = ({
	items,
	separator,
	className,
	classNames,
	...props
}: BreadcrumbProps) => (
	<BreadcrumbRoot aria-label="Breadcrumb" className={cn(className, classNames?.root)} {...props}>
		<BreadcrumbList className={classNames?.list}>
			{items.map((item, index) => (
				<Fragment key={item.key ?? index}>
					{index > 0 && (
						<BreadcrumbSeparator className={classNames?.separator}>{separator}</BreadcrumbSeparator>
					)}
					<BreadcrumbItem className={cn(item.className, classNames?.item)}>
						<BreadcrumbLink
							active={item.active}
							disabled={item.disabled}
							href={item.href}
							render={item.render}
							className={classNames?.link}
						>
							{item.label}
						</BreadcrumbLink>
					</BreadcrumbItem>
				</Fragment>
			))}
		</BreadcrumbList>
	</BreadcrumbRoot>
);
