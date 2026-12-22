import { useMemo } from 'react';
import {
	createBrowserRouter,
	Link,
	Navigate,
	NavLink,
	useLocation,
	type RouteObject,
} from 'react-router';
import { RouterProvider } from 'react-router/dom';
import {
	FullPageLoader,
	RedirectIfAuthenticated,
	RequireAccess,
	RequireAuth,
	SessionUnavailable,
	useAuth,
} from '@/providers/auth';
import { EditsProvider } from '@/providers/edits';
import {
	AppShell,
	type LayoutNavEntry,
	type LayoutNavGroup,
	type LayoutNavItem,
	type LayoutNavSeparator,
	type LayoutNavSubEntry,
	type LayoutNavSubGroup,
} from '@/providers/layout';
import { designEnabled, designHome, routes } from '@/routes';
import { workspaceHref, workspacePath } from '@/lib';
import { paths } from '@/paths';
import type { AppRoute, NavChild, NavEntry } from './types';
import { WorkspaceScope } from './workspace-guard';

export type { AppRoute, NavChild, NavEntry, RouteAudience } from './types';

type ShellRoute = Extract<AppRoute, { layout: 'shell' }>;

type NavRoute = ShellRoute & { nav: NavEntry };

type AccessFilter = <T extends { access?: NavChild['access'] }>(items: readonly T[]) => T[];

type Href = (path?: string) => string;

const keyFor = (route: AppRoute): string => route.path ?? 'index';

const linkFor = ({
	key,
	label,
	icon: Icon,
	href,
}: {
	key: string;
	label: string;
	icon?: NavEntry['icon'];
	href: string;
}): LayoutNavItem => ({
	type: 'item',
	key,
	label,
	icon: Icon ? <Icon /> : undefined,
	href,
	render: <NavLink to={href} />,
});

const grouped = <T,>({
	items,
	groupOf,
	toItem,
}: {
	items: readonly T[];
	groupOf: (item: T) => string | undefined;
	toItem: (item: T) => LayoutNavItem;
}): LayoutNavSubEntry[] => {
	const blocks: LayoutNavSubEntry[] = [];
	const groups = new Map<string, LayoutNavSubGroup>();

	for (const item of items) {
		const label = groupOf(item);
		if (label === undefined) {
			blocks.push(toItem(item));
			continue;
		}

		let group = groups.get(label);
		if (group === undefined) {
			group = { type: 'group', label, children: [] };
			groups.set(label, group);
			blocks.push(group);
		}
		group.children.push(toItem(item));
	}

	return blocks;
};

const hasHref = ({ entries, href }: { entries: LayoutNavSubEntry[]; href: string }): boolean =>
	entries.some((entry) =>
		entry.type === 'group'
			? hasHref({ entries: entry.children, href })
			: entry.href === href || hasHref({ entries: entry.children ?? [], href }),
	);

const childFor = ({ child, href }: { child: NavChild; href: Href }): LayoutNavItem =>
	linkFor({ key: child.path, label: child.label, icon: child.icon, href: href(child.path) });

const childrenFor = ({
	children,
	href,
}: {
	children: readonly NavChild[];
	href: Href;
}): LayoutNavSubEntry[] =>
	grouped({
		items: children,
		groupOf: (child) => child.group,
		toItem: (child) => childFor({ child, href }),
	});

const groupsFor = ({
	children,
	href,
}: {
	children: readonly NavChild[];
	href: Href;
}): LayoutNavEntry[] => {
	const blocks: LayoutNavEntry[] = [];
	const groups = new Map<string, LayoutNavGroup>();

	for (const child of children) {
		const item = childFor({ child, href });
		if (child.group === undefined) {
			blocks.push(item);
			continue;
		}

		let group = groups.get(child.group);
		if (group === undefined) {
			group = { type: 'group', label: child.group, children: [] };
			groups.set(child.group, group);
			blocks.push(group);
		}
		group.children.push(item);
	}

	return blocks;
};

const itemFor = ({
	route,
	children,
	href,
	pathname,
	nested,
}: {
	route: NavRoute;
	children: LayoutNavSubEntry[];
	href: Href;
	pathname: string;
	nested: boolean;
}): LayoutNavItem => {
	const own = href(route.path);
	return {
		...linkFor({ key: keyFor(route), label: route.nav.label, icon: route.nav.icon, href: own }),
		children: nested && children.length > 0 ? children : undefined,
		defaultOpen: nested && hasHref({ entries: children, href: pathname }) ? true : undefined,
	};
};

const navSeparator: LayoutNavSeparator = { type: 'separator' };

const navFor = ({
	navRoutes,
	pathname,
	href,
	filter,
	nested,
}: {
	navRoutes: NavRoute[];
	pathname: string;
	href: Href;
	filter: AccessFilter;
	nested: boolean;
}): LayoutNavEntry[] => {
	const childrenOf = (route: NavRoute): LayoutNavSubEntry[] =>
		childrenFor({ children: filter(route.nav.children ?? []), href });

	const visible = navRoutes.filter(
		(route) => route.nav.children === undefined || childrenOf(route).length > 0,
	);

	const sections: NavRoute[][] = [];
	for (const route of visible) {
		const current = sections.at(-1);
		if (current === undefined || route.nav.separator === true) sections.push([route]);
		else current.push(route);
	}

	return sections.flatMap((section, index) => [
		...(index === 0 ? [] : [navSeparator]),
		...grouped({
			items: section,
			groupOf: (route) => route.nav.group,
			toItem: (route) => itemFor({ route, pathname, href, children: childrenOf(route), nested }),
		}),
	]);
};

const NotFoundPage = () => (
	<div className="grid place-items-center p-12 text-center">
		<div className="space-y-2">
			<h2 className="text-lg font-semibold">Page not found</h2>
			<Link className="text-sm text-primary underline-offset-4 hover:underline" to="/">
				Back to overview
			</Link>
		</div>
	</div>
);

const elementFor = (route: AppRoute) => {
	const Page = route.page;
	return route.access ? (
		<RequireAccess access={route.access}>
			<Page />
		</RequireAccess>
	) : (
		<Page />
	);
};

const guardedElementFor = (route: AppRoute) => {
	const page = elementFor(route);

	if (route.layout === 'shell') return page;
	if (route.audience === 'anonymous')
		return <RedirectIfAuthenticated>{page}</RedirectIfAuthenticated>;
	if (route.audience === 'authenticated') return <RequireAuth>{page}</RequireAuth>;
	return page;
};

const routeObjectFor = (route: AppRoute): RouteObject =>
	route.path === undefined
		? { index: true, element: guardedElementFor(route) }
		: { path: route.path, element: guardedElementFor(route) };

const shellRoutes = routes.filter((route): route is ShellRoute => route.layout === 'shell');
const bareRoutes = routes.filter((route) => route.layout === 'bare');
const navRoutes = shellRoutes.filter((route): route is NavRoute => route.nav !== undefined);
const settingsRoute = navRoutes.find((route) => route.path === paths.settings);
const settingsChildren = settingsRoute?.nav?.children ?? [];

const WorkspaceEntry = () => {
	const { workspace } = useAuth();
	if (workspace === null) return null;

	return <Navigate to={workspaceHref({ slug: workspace.slug, path: paths.overview })} replace />;
};

const RootEntry = () => {
	const { status, workspace } = useAuth();

	if (status === 'loading') return <FullPageLoader />;
	if (workspace !== null)
		return <Navigate to={workspaceHref({ slug: workspace.slug, path: paths.overview })} replace />;
	if (status === 'unreachable') return <SessionUnavailable />;
	if (status === 'anonymous') return <Navigate to="/login" replace />;
	if (designEnabled) return <Navigate to={designHome} replace />;

	return null;
};

const AuthorizedShell = () => {
	const { workspace, filter } = useAuth();
	const { pathname } = useLocation();

	const current = workspace?.slug ?? '';
	const shellNav = useMemo(() => {
		const href = (path?: string) => workspaceHref({ slug: current, path });
		const visible = filter(navRoutes);
		const visibleSettings = filter(settingsChildren);
		const settingsRoot = href(paths.settings);
		const mainNav = navFor({ navRoutes: visible, pathname, href, filter, nested: false });
		const settingsKey = settingsRoute === undefined ? undefined : keyFor(settingsRoute);
		const isSettingsEntry = (entry: LayoutNavEntry): entry is LayoutNavItem =>
			(entry.type === undefined || entry.type === 'item') && entry.key === settingsKey;

		return {
			nav: mainNav.filter((entry) => !isSettingsEntry(entry)),
			bottomNav: mainNav.filter(isSettingsEntry),
			mobileNav: navFor({ navRoutes: visible, pathname, href, filter, nested: true }),
			settingsEntries: groupsFor({ children: visibleSettings, href }),
			settingsOpen:
				visibleSettings.length > 0 &&
				(pathname === settingsRoot || pathname.startsWith(`${settingsRoot}/`)),
		};
	}, [current, filter, pathname]);

	return (
		<EditsProvider>
			<AppShell
				nav={shellNav.nav}
				bottomNav={shellNav.bottomNav}
				mobileNav={shellNav.mobileNav}
				subSidebar={{ open: shellNav.settingsOpen, entries: shellNav.settingsEntries }}
			/>
		</EditsProvider>
	);
};

const shell = (
	<RequireAuth>
		<AuthorizedShell />
	</RequireAuth>
);

const router = createBrowserRouter([
	{ path: '/', element: <RootEntry /> },
	{
		element: shell,
		children: [
			{
				path: workspacePath,
				children: [
					{ index: true, element: <WorkspaceEntry /> },
					{
						path: ':slug',
						element: <WorkspaceScope />,
						children: [
							{ index: true, element: <Navigate to={paths.overview} replace /> },
							...shellRoutes.flatMap((route): RouteObject[] =>
								route.path === undefined ? [] : [{ path: route.path, element: elementFor(route) }],
							),
						],
					},
				],
			},
		],
	},
	...bareRoutes.map(routeObjectFor),
	{ path: '*', element: <NotFoundPage /> },
]);

export const Routes = () => <RouterProvider router={router} />;
