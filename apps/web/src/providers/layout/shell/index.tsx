import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { Nav } from '@/components';
import { useGlobal, useMediaQuery } from '@/hooks';
import { workspaceHref } from '@/lib';
import { paths } from '@/paths';
import { useAuth } from '@/providers/auth';
import { SearchDialog, SearchTrigger } from '@/providers/search';
import { Layout, type LayoutNavEntry } from '../frame';
import { LayoutHeaderContext, type LayoutHeaderContent } from '../frame/header/context';
import { ShellFooter } from './footer';
import { WorkspaceSwitcher } from './workspace';

type ShellSubSidebar = {
	open: boolean;
	entries: LayoutNavEntry[];
};

type IPropsType = {
	nav: LayoutNavEntry[];
	mobileNav?: LayoutNavEntry[];
	subSidebar?: ShellSubSidebar;
};

type Crumb = { key: string; label: string; href: string; icon?: ReactNode };

type TrailNode = {
	type?: 'item' | 'group' | 'separator' | 'skeleton';
	key?: string;
	label?: string;
	href?: string;
	icon?: ReactNode;
	children?: TrailNode[];
};

const activeCrumbOf = ({
	entries,
	pathname,
}: {
	entries: TrailNode[];
	pathname: string;
}): Crumb | undefined => {
	let deepest: Crumb | undefined;

	const walk = (nodes: TrailNode[]): void => {
		for (const node of nodes) {
			if (node.type === 'separator' || node.type === 'skeleton') continue;
			if (node.type === 'group') {
				walk(node.children ?? []);
				continue;
			}

			if (node.key !== undefined && node.label !== undefined && node.href !== undefined) {
				const matches = node.href === pathname || pathname.startsWith(`${node.href}/`);
				if (matches && (deepest === undefined || node.href.length > deepest.href.length)) {
					deepest = { key: node.key, label: node.label, href: node.href, icon: node.icon };
				}
			}

			if (node.children !== undefined) walk(node.children);
		}
	};

	walk(entries);
	return deepest;
};

export const AppShell = ({ nav, mobileNav, subSidebar }: IPropsType) => {
	const navigate = useNavigate();
	const location = useLocation();
	const { workspace } = useAuth();
	const { collapsed, actions } = useGlobal();
	const desktop = useMediaQuery('(min-width: 768px)');
	const [searchOpen, setSearchOpen] = useState(false);
	const searchShortcut = useMemo(
		() => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘ K' : 'Ctrl K'),
		[],
	);
	const [header, setHeader] = useState<LayoutHeaderContent | null | undefined>(undefined);
	const lastPage = useRef<string | null>(null);
	const subSidebarOpen = subSidebar?.open === true;
	const subEntries = (subSidebar?.entries ?? []) as TrailNode[];
	const desktopNav = nav as TrailNode[];
	const selectedKey = activeCrumbOf({
		entries: desktopNav,
		pathname: location.pathname,
	})?.key;
	const mobileSelectedKey = activeCrumbOf({
		entries: (mobileNav ?? nav) as TrailNode[],
		pathname: location.pathname,
	})?.key;
	const subSelectedKey = activeCrumbOf({
		entries: subEntries,
		pathname: location.pathname,
	})?.key;
	const current = activeCrumbOf({
		entries: [...desktopNav, ...subEntries],
		pathname: location.pathname,
	});
	const icon = header?.icon ?? current?.icon;
	const headerHidden = header === null || header?.hidden === true;

	useEffect(() => {
		if (subSidebarOpen) return;
		lastPage.current = location.pathname;
	}, [subSidebarOpen, location.pathname]);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (
				event.defaultPrevented ||
				event.isComposing ||
				event.repeat ||
				event.altKey ||
				event.shiftKey ||
				!(event.metaKey || event.ctrlKey) ||
				event.key.toLowerCase() !== 'k'
			) {
				return;
			}
			if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
			event.preventDefault();
			setSearchOpen(true);
		};

		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, []);

	const searchTrigger = (
		<SearchTrigger onOpen={() => setSearchOpen(true)} shortcut={searchShortcut} />
	);

	const closeSubSidebar = () => {
		const fallback =
			workspace === null ? '/' : workspaceHref({ slug: workspace.slug, path: paths.overview });
		navigate(lastPage.current ?? fallback);
	};

	return (
		<Layout
			nav={nav}
			mobileNav={mobileNav}
			selectedKey={selectedKey}
			mobileSelectedKey={mobileSelectedKey}
			title={<WorkspaceSwitcher />}
			collapsible
			collapsed={collapsed}
			onCollapsedChange={(next) => actions.set({ collapsed: next })}
			subSidebar={{
				open: subSidebarOpen && desktop,
				title: 'Settings',
				backLabel: 'Back',
				onBack: closeSubSidebar,
				children: (
					<Nav
						items={subSidebar?.entries ?? []}
						selectedKey={subSelectedKey}
						classNames={{
							root: 'gap-(--sb-section)',
							group: 'gap-0 p-0',
							list: 'gap-0.5',
							item: 'w-full',
						}}
					/>
				),
			}}
			resetScrollKey={location.pathname}
			brandActions={collapsed ? undefined : searchTrigger}
			toolbar={collapsed ? searchTrigger : undefined}
			footer={<ShellFooter />}
		>
			{!headerHidden && (
				<Layout.Header
					title={
						<span className="flex min-w-0 items-center gap-2">
							{icon !== undefined && (
								<span className="flex shrink-0 items-center text-foreground/70 [&_svg]:size-4">
									{icon}
								</span>
							)}
							<span className="truncate">{header?.title ?? current?.label}</span>
						</span>
					}
					description={header?.description}
					actions={header?.actions}
				>
					{header?.children}
				</Layout.Header>
			)}
			<LayoutHeaderContext.Provider value={setHeader}>
				<Layout.Content>
					<Outlet />
				</Layout.Content>
			</LayoutHeaderContext.Provider>

			<SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
		</Layout>
	);
};
