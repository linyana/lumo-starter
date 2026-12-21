import { CircleUserRound, EllipsisVertical, LogOut } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { Avatar, Button, Menu, Spinner } from '@/components';
import { useGlobal } from '@/hooks';
import { AccountDialog } from '@/pages/account';
import { useAuth } from '@/providers/auth';
import { SearchDialog, SearchTrigger } from '@/providers/search';
import {
	Layout,
	LayoutHeaderContext,
	type LayoutHeaderContent,
	type LayoutNavEntry,
} from '../frame';
import { WorkspaceSwitcher } from './workspace';

type IPropsType = {
	nav: LayoutNavEntry[];
};

const keysByHref = (entries: LayoutNavEntry[]): Map<string, string> =>
	new Map(
		entries.flatMap((entry): [string, string][] => {
			if (entry.type === 'separator' || entry.type === 'skeleton') return [];
			if (entry.type === 'group') return [...keysByHref(entry.children)];
			const own: [string, string][] = entry.href === undefined ? [] : [[entry.href, entry.key]];
			return [...own, ...keysByHref(entry.children ?? [])];
		}),
	);

type Crumb = { key: string; label: string; href: string; icon?: ReactNode };

type TrailNode = {
	type?: 'item' | 'group' | 'separator' | 'skeleton';
	key?: string;
	label?: string;
	href?: string;
	icon?: ReactNode;
	children?: TrailNode[];
};

const ancestorsOf = ({
	entries,
	pathname,
}: {
	entries: TrailNode[];
	pathname: string;
}): Crumb[] => {
	let deepest: Crumb[] = [];

	const walk = ({ nodes, trail }: { nodes: TrailNode[]; trail: Crumb[] }): void => {
		for (const node of nodes) {
			if (node.type === 'separator' || node.type === 'skeleton') continue;
			if (node.type === 'group') {
				walk({ nodes: node.children ?? [], trail });
				continue;
			}

			const next =
				node.key === undefined || node.label === undefined || node.href === undefined
					? trail
					: [...trail, { key: node.key, label: node.label, href: node.href, icon: node.icon }];

			if (
				node.href !== undefined &&
				(node.href === pathname || pathname.startsWith(`${node.href}/`)) &&
				next.length > deepest.length
			) {
				deepest = next;
			}

			if (node.children !== undefined) walk({ nodes: node.children, trail: next });
		}
	};

	walk({ nodes: entries, trail: [] });
	return deepest;
};

export const AppShell = ({ nav }: IPropsType) => {
	const navigate = useNavigate();
	const location = useLocation();
	const { user, logout } = useAuth();
	const { collapsed, actions } = useGlobal();
	const [loggingOut, setLoggingOut] = useState(false);
	const [accountOpen, setAccountOpen] = useState(false);
	const [searchOpen, setSearchOpen] = useState(false);
	const searchShortcut = useMemo(
		() => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘ K' : 'Ctrl K'),
		[],
	);
	const [header, setHeader] = useState<LayoutHeaderContent | null | undefined>(undefined);
	const logoutStarted = useRef(false);
	const trail = ancestorsOf({
		entries: nav as TrailNode[],
		pathname: location.pathname,
	});
	const current = trail.at(-1);
	const icon = header?.icon ?? current?.icon;
	const headerHidden = header === null || header?.hidden === true;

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
			selectedKey={keysByHref(nav).get(location.pathname)}
			title={<WorkspaceSwitcher />}
			collapsible
			collapsed={collapsed}
			onCollapsedChange={(next) => actions.set({ collapsed: next })}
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
								label: 'Account',
								icon: <CircleUserRound />,
								separatorBefore: true,
								onClick: () => {
									setAccountOpen(true);
								},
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
								<span className="flex shrink-0 items-center text-foreground/75 [&_svg]:size-4">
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

			<AccountDialog open={accountOpen} onOpenChange={setAccountOpen} />
			<SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
		</Layout>
	);
};
