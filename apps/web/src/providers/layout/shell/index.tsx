import { EllipsisVertical, LogOut } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { Avatar, Button, Menu, Nav, Spinner } from '@/components';
import { useGlobal, useMediaQuery } from '@/hooks';
import { workspaceHref } from '@/lib';
import { paths } from '@/paths';
import { useAuth } from '@/providers/auth';
import { SearchDialog, SearchTrigger } from '@/providers/search';
import {
	Layout,
	LayoutHeaderContext,
	type LayoutHeaderContent,
	type LayoutNavEntry,
} from '../frame';
import { WorkspaceSwitcher } from './workspace';

type ShellSubSidebar = {
	open: boolean;
	entries: LayoutNavEntry[];
};

type IPropsType = {
	nav: LayoutNavEntry[];
	bottomNav?: LayoutNavEntry[];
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

export const AppShell = ({ nav, bottomNav, mobileNav, subSidebar }: IPropsType) => {
	const navigate = useNavigate();
	const location = useLocation();
	const { workspace, user, logout } = useAuth();
	const { collapsed, actions } = useGlobal();
	const desktop = useMediaQuery('(min-width: 768px)');
	const [loggingOut, setLoggingOut] = useState(false);
	const [searchOpen, setSearchOpen] = useState(false);
	const searchShortcut = useMemo(
		() => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘ K' : 'Ctrl K'),
		[],
	);
	const [header, setHeader] = useState<LayoutHeaderContent | null | undefined>(undefined);
	const logoutStarted = useRef(false);
	const lastPage = useRef<string | null>(null);
	const subSidebarOpen = subSidebar?.open === true;
	const subEntries = (subSidebar?.entries ?? []) as TrailNode[];
	const desktopNav = [...nav, ...(bottomNav ?? [])] as TrailNode[];
	const selectedKey = activeCrumbOf({
		entries: desktopNav,
		pathname: location.pathname,
	})?.key;
	const mobileSelectedKey = activeCrumbOf({
		entries: [
			...(mobileNav ?? nav),
			...(mobileNav === undefined ? (bottomNav ?? []) : []),
		] as TrailNode[],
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

	const handleLogout = async () => {
		if (logoutStarted.current) return;
		logoutStarted.current = true;
		setLoggingOut(true);
		await logout().catch(() => undefined);
		navigate('/login', { replace: true });
	};

	return (
		<Layout
			nav={nav}
			bottomNav={bottomNav}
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
			footer={
				user ? (
					<Menu
						side="right"
						align="end"
						className="min-w-64"
						items={[
							{
								type: 'content',
								content: (
									<div className="flex items-center gap-3 px-3 py-2">
										<Avatar
											alt={user.username}
											shape="square"
											className="bg-neutral-500 text-white"
										/>
										<div className="flex flex-col items-start">
											<p className="text-sm font-medium">{user.username}</p>
											<p className="text-xs text-muted-foreground">{user.email}</p>
										</div>
									</div>
								),
							},
							{
								label: loggingOut ? 'Logging out…' : 'Log out',
								icon: loggingOut ? <Spinner size={1} label="Logging out" /> : <LogOut />,
								disabled: loggingOut,
								closeOnClick: false,
								separatorBefore: true,
								destructive: true,
								onClick: () => {
									void handleLogout();
								},
							},
						]}
						trigger={
							<Button
								variant="ghost"
								aria-label="Account menu"
								className="gap-3 p-2 group-data-compact:p-0"
							>
								<Avatar alt={user.username} shape="square" className="bg-neutral-500 text-white" />
								<div className="flex min-w-0 flex-1 flex-col text-left group-data-compact:hidden">
									<p className="truncate text-sm font-medium">{user.username}</p>
									<p className="truncate text-xs text-muted-foreground">{user.email}</p>
								</div>
								<EllipsisVertical className="group-data-compact:hidden" />
							</Button>
						}
					/>
				) : null
			}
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
