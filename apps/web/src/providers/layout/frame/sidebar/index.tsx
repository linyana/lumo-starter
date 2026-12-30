import { PanelLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button, Nav, ScrollArea } from '@/components';
import { cn } from '@/lib/utils';
import type { LayoutNavEntry } from '../types';

export type SidebarProps = {
	nav?: LayoutNavEntry[];
	bottomNav?: LayoutNavEntry[];
	selectedKey?: string;
	onSelect?: (key: string) => void;
	logo?: ReactNode;
	title?: ReactNode;
	brandActions?: ReactNode;
	toolbar?: ReactNode;
	footer?: ReactNode;
	collapsible?: boolean;
	collapsed?: boolean;
	open?: boolean;
	onToggle?: () => void;
	className?: string;
};

const noNav: LayoutNavEntry[] = [];

const rowColor = cn(
	'text-foreground/70 hover:text-foreground',
	'dark:text-foreground/60 dark:hover:text-foreground dark:data-active:text-accent-foreground',
);
const row = cn(
	'h-(--sb-row) gap-(--sb-gap) rounded-(--sb-radius) px-(--sb-inset) py-0',
	'[&_svg]:size-(--sb-icon) [&_svg:not([class*="stroke-"])]:stroke-[1.5]',
	rowColor,
);
const subRow = row;

export const sidebarNavClassNames = {
	root: 'gap-(--sb-section) [&_[data-slot=nav-sub-list]]:mt-0.5 [&_[data-slot=nav-sub-list]]:gap-0.5',
	group: 'gap-0 p-0',
	list: 'gap-0.5',
	item: 'w-full',
	button: row,
	subButton: subRow,
	subList: 'ms-4 me-2 mt-0.5 gap-0.5',
	groupLabel: 'h-(--sb-label) pe-(--sb-inset) ps-[calc(var(--sb-inset)_+_var(--sb-nudge))]',
	badge: 'inset-e-(--sb-inset) text-muted-foreground',
};

function RailSlot({
	slot,
	compact,
	children,
}: {
	slot: string;
	compact: boolean;
	children: ReactNode;
}) {
	return (
		<div data-slot={slot} className="shrink-0 p-(--sb-pad)">
			<Nav compact={compact}>{children}</Nav>
		</div>
	);
}

export function Sidebar({ className, collapsed = false, open = true, ...props }: SidebarProps) {
	return (
		<aside
			data-slot="layout-sidebar"
			data-collapsed={collapsed ? '' : undefined}
			inert={!open}
			className={cn(
				'hidden h-full shrink-0 overflow-hidden md:flex',
				'transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
				open ? (collapsed ? 'w-(--sidebar-width-icon)' : 'w-(--sidebar-width)') : 'w-0',
				className,
			)}
		>
			<div
				data-slot="layout-sidebar-panel"
				className={cn(
					'flex h-full shrink-0 flex-col bg-sidebar text-sidebar-foreground',
					'transition-[opacity,translate] duration-200 ease-(--ease-overlay) motion-reduce:transition-none',
					collapsed ? 'w-(--sidebar-width-icon)' : 'w-(--sidebar-width)',
					open ? 'translate-x-0 opacity-100' : '-translate-x-4 opacity-0',
				)}
			>
				<SidebarContent collapsed={collapsed} {...props} />
			</div>
		</aside>
	);
}

export function SidebarContent({
	nav = noNav,
	bottomNav,
	selectedKey,
	onSelect,
	logo,
	title,
	brandActions,
	toolbar,
	footer,
	collapsible = false,
	collapsed = false,
	onToggle,
	className,
}: SidebarProps) {
	return (
		<div
			data-slot="layout-sidebar-content"
			className={cn('flex h-full min-h-0 w-full flex-col', className)}
		>
			<div
				data-slot="layout-sidebar-header"
				className="relative flex h-(--sb-band) shrink-0 items-center gap-(--sb-gap) px-(--sb-pad)"
			>
				{(title !== undefined || logo !== undefined) && (
					<div
						data-slot="layout-sidebar-title"
						className={cn(
							'flex min-w-0 flex-1 items-center gap-(--sb-gap) overflow-hidden',
							logo !== undefined && 'text-base font-semibold tracking-tight',
							collapsible && 'pe-(--sb-row)',
							collapsed && 'justify-center',
						)}
					>
						{!collapsed && logo !== undefined && (
							<span data-slot="layout-sidebar-logo" className="flex shrink-0 items-center">
								{logo}
							</span>
						)}
						{!collapsed && title}
					</div>
				)}
				{brandActions !== undefined && (
					<div
						data-slot="layout-brand-actions"
						className={cn('flex shrink-0 items-center gap-0', collapsible && 'me-(--sb-row)')}
					>
						{brandActions}
					</div>
				)}
				{collapsible && (
					<Button
						variant="ghost"
						size="sm"
						className="absolute top-(--sb-pad) size-(--sb-row) rounded-(--sb-radius) p-0 text-muted-foreground hover:text-foreground [&_svg]:size-(--sb-icon)"
						style={{ left: 'calc(100% - var(--sb-pad) - var(--sb-row))' }}
						aria-label={collapsed ? 'expand sidebar' : 'collapse sidebar'}
						aria-expanded={!collapsed}
						onClick={onToggle}
						icon={<PanelLeft />}
					/>
				)}
			</div>
			{toolbar !== undefined && (
				<RailSlot slot="layout-toolbar" compact={collapsed}>
					{toolbar}
				</RailSlot>
			)}
			<ScrollArea className="flex-1" classNames={{ viewport: 'overflow-x-clip p-(--sb-pad)' }}>
				<Nav
					items={nav}
					compact={collapsed}
					selectedKey={selectedKey}
					onSelect={onSelect}
					classNames={sidebarNavClassNames}
				/>
			</ScrollArea>
			{(footer !== undefined || bottomNav !== undefined) && (
				<div data-slot="layout-footer" className="flex shrink-0 flex-col gap-0.5 p-(--sb-pad)">
					{bottomNav !== undefined && (
						<Nav
							items={bottomNav}
							compact={collapsed}
							selectedKey={selectedKey}
							onSelect={onSelect}
							classNames={sidebarNavClassNames}
						/>
					)}
					{footer !== undefined && <Nav compact={collapsed}>{footer}</Nav>}
				</div>
			)}
		</div>
	);
}
