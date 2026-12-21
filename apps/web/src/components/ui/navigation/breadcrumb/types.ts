import type { ComponentProps, ReactElement, ReactNode } from 'react';
import type { SlotClassNames } from '@/components/types';

export type BreadcrumbEntry = {
	key?: string;
	label: ReactNode;
	href?: string;
	render?: ReactElement;
	active?: boolean;
	disabled?: boolean;
	className?: string;
};

export type BreadcrumbSlots = 'root' | 'list' | 'item' | 'link' | 'separator';

export type BreadcrumbProps = Omit<ComponentProps<'nav'>, 'children' | 'className'> & {
	items: BreadcrumbEntry[];
	separator?: ReactNode;
	className?: string;
	classNames?: SlotClassNames<BreadcrumbSlots>;
};
