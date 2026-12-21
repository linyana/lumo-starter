import { LayoutDashboard, ClipboardClock, Settings, UserShield, Users } from 'lucide-react';
import {
	AuditPage,
	DashboardPage,
	DesignComponentPage,
	DesignComponentsPage,
	DesignConceptsPage,
	DesignPlaygroundPage,
	DesignTokensPage,
	LoginPage,
	MembersPage,
	RegisterPage,
	RoleCreatePage,
	RolesPage,
	SettingsPage,
} from '@/pages';
import { paths } from '@/paths';
import type { AppRoute } from '@/providers/routes';

export const designHome = '/design/components';

export const designEnabled = import.meta.env.DEV || import.meta.env.VITE_DESIGN === 'true';

const designRoutes: AppRoute[] = designEnabled
	? [
			{ path: 'design', layout: 'bare', audience: 'public', page: DesignPlaygroundPage },
			{ path: 'design/tokens', layout: 'bare', audience: 'public', page: DesignTokensPage },
			{ path: 'design/concepts', layout: 'bare', audience: 'public', page: DesignConceptsPage },
			{
				path: 'design/components',
				layout: 'bare',
				audience: 'public',
				page: DesignComponentsPage,
			},
			{
				path: 'design/components/:name',
				layout: 'bare',
				audience: 'public',
				page: DesignComponentPage,
			},
		]
	: [];

export const routes: AppRoute[] = [
	{
		path: paths.overview,
		layout: 'shell',
		page: DashboardPage,
		nav: { label: 'Overview', icon: LayoutDashboard },
	},
	{
		path: paths.settings,
		layout: 'shell',
		page: SettingsPage,
		nav: {
			label: 'Settings',
			icon: Settings,
			children: [
				{
					label: 'Members',
					path: paths.members,
					icon: Users,
					access: { permission: 'member:read' },
				},
				{
					label: 'Roles',
					path: paths.roles,
					icon: UserShield,
					access: { permission: 'role:read' },
				},
				{
					label: 'Audit log',
					path: paths.audit,
					icon: ClipboardClock,
					access: { permission: 'audit:read' },
				},
			],
		},
	},
	{
		path: paths.members,
		layout: 'shell',
		page: MembersPage,
		access: { permission: 'member:read' },
	},
	{
		path: paths.roles,
		layout: 'shell',
		page: RolesPage,
		access: { permission: 'role:read' },
	},
	{
		path: paths.roleCreate,
		layout: 'shell',
		page: RoleCreatePage,
		access: { permission: 'role:create' },
	},
	{
		path: paths.audit,
		layout: 'shell',
		page: AuditPage,
		access: { permission: 'audit:read' },
	},
	{ path: 'login', layout: 'bare', page: LoginPage, audience: 'anonymous' },
	{ path: 'register', layout: 'bare', page: RegisterPage, audience: 'anonymous' },
	...designRoutes,
];
