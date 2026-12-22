import {
	Building2,
	CircleUserRound,
	ClipboardClock,
	LayoutDashboard,
	Settings,
	SlidersHorizontal,
	UserShield,
	Users,
	Brain,
} from 'lucide-react';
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
	PreferencePage,
	ProfilePage,
	ProviderPage,
	RegisterPage,
	RoleCreatePage,
	RolesPage,
	SettingsPage,
	WorkspaceGeneralPage,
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
		path: paths.members,
		layout: 'shell',
		page: MembersPage,
		access: { permission: 'member:read' },
		nav: { label: 'Members', icon: Users },
	},
	{
		path: paths.roles,
		layout: 'shell',
		page: RolesPage,
		access: { permission: 'role:read' },
		nav: { label: 'Roles', icon: UserShield },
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
					group: 'Account',
					label: 'Preference',
					path: paths.preference,
					icon: SlidersHorizontal,
				},
				{
					group: 'Account',
					label: 'Profile',
					path: paths.profile,
					icon: CircleUserRound,
				},
				{
					group: 'Workspace',
					label: 'General',
					path: paths.general,
					icon: Building2,
					access: { permission: 'workspace:update' },
				},
				{
					group: 'Workspace',
					label: 'Members',
					path: paths.settingsMembers,
					icon: Users,
					access: { permission: 'member:read' },
				},
				{
					group: 'Workspace',
					label: 'Roles',
					path: paths.settingsRoles,
					icon: UserShield,
					access: { permission: 'role:read' },
				},
				{
					group: 'Workspace',
					label: 'Audit log',
					path: paths.audit,
					icon: ClipboardClock,
					access: { permission: 'audit:read' },
				},
				{
					group: 'Agent',
					label: 'Providers',
					path: paths.provider,
					icon: Brain,
					access: { permission: 'provider:read' },
				},
			],
		},
	},
	{
		path: paths.profile,
		layout: 'shell',
		page: ProfilePage,
	},
	{
		path: paths.preference,
		layout: 'shell',
		page: PreferencePage,
	},
	{
		path: paths.general,
		layout: 'shell',
		page: WorkspaceGeneralPage,
		access: { permission: 'workspace:update' },
	},
	{
		path: paths.roleCreate,
		layout: 'shell',
		page: RoleCreatePage,
		access: { permission: 'role:create' },
	},
	{
		path: paths.settingsMembers,
		layout: 'shell',
		page: MembersPage,
		access: { permission: 'member:read' },
	},
	{
		path: paths.settingsRoles,
		layout: 'shell',
		page: RolesPage,
		access: { permission: 'role:read' },
	},
	{
		path: paths.settingsRoleCreate,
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
	{
		path: paths.provider,
		layout: 'shell',
		page: ProviderPage,
		access: { permission: 'provider:read' },
	},
	{ path: 'login', layout: 'bare', page: LoginPage, audience: 'anonymous' },
	{ path: 'register', layout: 'bare', page: RegisterPage, audience: 'anonymous' },
	...designRoutes,
];
