import {
	ChevronRight,
	ChevronsUpDown,
	CircleUserRound,
	EllipsisVertical,
	LogOut,
} from 'lucide-react';
import { Fragment, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { Avatar, Button, Menu, Spinner } from '@/components';
import { useGlobal } from '@/hooks';
import { workspaceHref } from '@/lib';
import { paths } from '@/paths';
import { AccountDialog } from '@/pages/account';
import { useAuth } from '@/providers/auth';
import { attempt } from '@/providers/edits';
import {
	Layout,
	LayoutHeaderContext,
	type LayoutHeaderContent,
	type LayoutNavEntry,
} from '../frame';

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

type Crumb = { key: string; label: string; href: string };

type TrailNode = {
	type?: 'item' | 'group' | 'separator' | 'skeleton';
	key?: string;
	label?: string;
	href?: string;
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
					: [...trail, { key: node.key, label: node.label, href: node.href }];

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

const Breadcrumb = ({ trail, pathname }: { trail: Crumb[]; pathname: string }) => (
	<nav
		aria-label="Breadcrumb"
		data-slot="layout-breadcrumb"
		className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground"
	>
		{trail.map((crumb, index) => (
			<Fragment key={crumb.key}>
				{index > 0 && <ChevronRight aria-hidden="true" className="size-3 shrink-0 opacity-60" />}
				{crumb.href === pathname ? (
					<span aria-current="page" className="truncate text-foreground">
						{crumb.label}
					</span>
				) : (
					<Link
						to={crumb.href}
						className="truncate underline-offset-4 hover:text-foreground hover:underline"
					>
						{crumb.label}
					</Link>
				)}
			</Fragment>
		))}
	</nav>
);

export const AppShell = ({ nav }: IPropsType) => {
	const navigate = useNavigate();
	const location = useLocation();
	const { user, workspace, workspaces, switchWorkspace, logout } = useAuth();
	const { collapsed, actions } = useGlobal();
	const [loggingOut, setLoggingOut] = useState(false);
	const [accountOpen, setAccountOpen] = useState(false);
	const [header, setHeader] = useState<LayoutHeaderContent | null>(null);
	const logoutStarted = useRef(false);
	const trail = ancestorsOf({
		entries: nav as TrailNode[],
		pathname: location.pathname,
	});

	const brand =
		workspace === null ? (
			'Lumo Starter'
		) : workspaces.length > 1 ? (
			<Menu
				side="bottom"
				align="start"
				className="min-w-56"
				trigger={
					<Button
						variant="ghost"
						size="sm"
						className="-ms-2 max-w-full"
						aria-label="Switch workspace"
					>
						<span className="truncate">{workspace.name}</span>
						<ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
					</Button>
				}
				items={workspaces.map((entry) => ({
					label: entry.name,
					disabled: entry.id === workspace.id,
					onClick: () => {
						attempt(() => {
							void switchWorkspace(entry.id).then(() => {
								navigate(workspaceHref({ slug: entry.slug, path: paths.overview }));
							});
						});
					},
				}))}
			/>
		) : (
			<Link to={workspaceHref({ slug: workspace.slug, path: paths.overview })} className="truncate">
				{workspace.name}
			</Link>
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
			logo={<img src="/logo.svg" alt="" className="size-5 shrink-0" />}
			title={brand}
			collapsible
			collapsed={collapsed}
			onCollapsedChange={(next) => actions.set({ collapsed: next })}
			resetScrollKey={location.pathname}
			footer={
				user ? (
					<Menu
						side="right"
						className="min-w-64"
						items={[
							{
								type: 'content',
								content: (
									<div className="flex items-center gap-3 px-3 py-2">
										<Avatar alt={user.username} shape="square" />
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
								onClick: () => {
									handleLogout();
								},
							},
						]}
						trigger={
							<Button
								variant="ghost"
								aria-label="Account menu"
								className="gap-3 p-2 group-data-compact:p-0"
							>
								<Avatar alt={user.username} shape="square" />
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
			<Layout.Header
				breadcrumb={
					header?.breadcrumb !== undefined ? (
						header.breadcrumb
					) : trail.length > 0 ? (
						<Breadcrumb trail={trail} pathname={location.pathname} />
					) : undefined
				}
				title={header?.title}
				description={header?.description}
				actions={header?.actions}
			>
				{header?.children}
			</Layout.Header>

			<LayoutHeaderContext.Provider value={setHeader}>
				<Layout.Content>
					<Outlet />
				</Layout.Content>
			</LayoutHeaderContext.Provider>

			<AccountDialog open={accountOpen} onOpenChange={setAccountOpen} />
		</Layout>
	);
};
