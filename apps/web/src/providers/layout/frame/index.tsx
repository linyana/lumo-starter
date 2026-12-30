import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	type ComponentProps,
	type ReactNode,
} from 'react';
import type { VariantProps } from 'tailwind-variants';
import { cn } from '@/lib/utils';
import { Content } from './content';
import { Header } from './header';
import { MobileNavigation } from './mobile';
import { Sidebar } from './sidebar';
export { sidebarNavClassNames } from './sidebar';
import { SubSidebar, type SubSidebarProps } from './sub-sidebar';
import type { LayoutNavEntry } from './types';
import { layoutVariants } from './variants';

type IPropsType = Omit<ComponentProps<'div'>, 'title' | 'onSelect'> & {
	variant?: VariantProps<typeof layoutVariants>['variant'];
	nav?: LayoutNavEntry[];
	bottomNav?: LayoutNavEntry[];
	mobileNav?: LayoutNavEntry[];
	selectedKey?: string;
	mobileSelectedKey?: string;
	onSelect?: (key: string) => void;
	logo?: ReactNode;
	title?: ReactNode;
	brandActions?: ReactNode;
	toolbar?: ReactNode;
	footer?: ReactNode;
	collapsible?: boolean;
	defaultCollapsed?: boolean;
	collapsed?: boolean;
	onCollapsedChange?: (collapsed: boolean) => void;
	subSidebar?: SubSidebarProps;
	resetScrollKey?: string;
	header?: ReactNode;
};

function LayoutRoot({
	variant = 'default',
	nav,
	bottomNav,
	mobileNav,
	selectedKey,
	mobileSelectedKey,
	onSelect,
	logo,
	title,
	brandActions,
	toolbar,
	footer,
	collapsible = false,
	defaultCollapsed = false,
	collapsed,
	onCollapsedChange,
	subSidebar,
	resetScrollKey,
	header,
	className,
	children,
	...props
}: IPropsType) {
	const { root, main, frame, surface } = layoutVariants({ variant });
	const [uncontrolled, setUncontrolled] = useState(defaultCollapsed);
	const isCollapsed = collapsed ?? uncontrolled;
	const surfaceRef = useRef<HTMLElement>(null);
	const shownKey = useRef(resetScrollKey);
	const hasHeader = header !== undefined && header !== null && header !== false;

	useLayoutEffect(() => {
		if (shownKey.current === resetScrollKey) return;
		shownKey.current = resetScrollKey;
		surfaceRef.current?.scrollTo({ top: 0, behavior: 'instant' });
	}, [resetScrollKey]);

	const toggle = useCallback(() => {
		const next = !isCollapsed;
		setUncontrolled(next);
		onCollapsedChange?.(next);
	}, [isCollapsed, onCollapsedChange]);

	const subSidebarOpen = subSidebar?.open === true;

	useEffect(() => {
		if (!collapsible) return;

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'b' && (event.metaKey || event.ctrlKey)) {
				event.preventDefault();
				toggle();
			}
		};

		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [collapsible, toggle]);

	return (
		<div
			data-slot="layout"
			data-variant={variant}
			data-collapsed={isCollapsed ? '' : undefined}
			className={cn(root(), className)}
			{...props}
		>
			<Sidebar
				nav={nav}
				bottomNav={bottomNav}
				selectedKey={selectedKey}
				onSelect={onSelect}
				logo={logo}
				title={title}
				brandActions={brandActions}
				toolbar={toolbar}
				footer={footer}
				collapsible={collapsible}
				collapsed={isCollapsed}
				open={!subSidebarOpen}
				onToggle={toggle}
			/>
			{subSidebar !== undefined && <SubSidebar {...subSidebar} />}
			<div data-slot="layout-main" className={main()}>
				{header}
				{nav !== undefined && (
					<MobileNavigation
						nav={mobileNav ?? nav}
						selectedKey={mobileSelectedKey ?? selectedKey}
						onSelect={onSelect}
						logo={logo}
						title={title}
						brandActions={brandActions}
						toolbar={toolbar}
						footer={footer}
						resetScrollKey={resetScrollKey}
					/>
				)}
				<div data-slot="layout-frame" className={cn(frame(), hasHeader && 'md:pt-0')}>
					<main ref={surfaceRef} data-slot="layout-surface" className={surface()}>
						{children}
					</main>
				</div>
			</div>
		</div>
	);
}

export const Layout = Object.assign(LayoutRoot, { Header, Content });

export type { LayoutHeaderContent } from './header';

export type {
	LayoutNavEntry,
	LayoutNavGroup,
	LayoutNavItem,
	LayoutNavSeparator,
	LayoutNavSkeleton,
	LayoutNavSubEntry,
	LayoutNavSubGroup,
} from './types';
export type { SidebarProps } from './sidebar';
export type { SubSidebarProps } from './sub-sidebar';
