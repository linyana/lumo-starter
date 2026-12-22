import type { Permission } from '@lumo/shared';
import {
	LayoutDashboard,
	ScrollText,
	Settings,
	ShieldCheck,
	Users,
	Brain,
	type LucideIcon,
} from 'lucide-react';
import { membersApi, rolesApi } from '@/api';
import { paths } from '@/paths';

export type SearchModuleKey = 'overview' | 'settings' | 'members' | 'roles' | 'audit' | 'providers';

export type SearchModule = {
	key: SearchModuleKey;
	label: string;
	hint: string;
	icon: LucideIcon;
	path?: string;
	permission?: Permission;
};

export const SEARCH_MODULES: readonly SearchModule[] = [
	{
		key: 'overview',
		label: 'Overview',
		hint: 'Workspace dashboard',
		icon: LayoutDashboard,
		path: paths.overview,
	},
	{
		key: 'settings',
		label: 'Settings',
		hint: 'Workspace administration',
		icon: Settings,
		path: paths.settings,
	},
	{
		key: 'members',
		label: 'Members',
		hint: 'People who can sign in here',
		icon: Users,
		path: paths.members,
		permission: 'member:read',
	},
	{
		key: 'roles',
		label: 'Roles',
		hint: 'Named sets of permissions',
		icon: ShieldCheck,
		path: paths.roles,
		permission: 'role:read',
	},
	{
		key: 'audit',
		label: 'Audit log',
		hint: 'Every privilege change',
		icon: ScrollText,
		path: paths.audit,
		permission: 'audit:read',
	},
	{
		key: 'providers',
		label: 'View AI Provider',
		hint: 'View AI Provider',
		icon: Brain,
		path: paths.provider,
		permission: 'provider:read',
	},
];

export const searchModuleOf = (key: SearchModuleKey): SearchModule => {
	const found = SEARCH_MODULES.find((module) => module.key === key);
	if (found === undefined) throw new Error(`Unknown search module: ${key}`);
	return found;
};

export type SearchResult = {
	id: string;
	module: SearchModuleKey;
	title: string;
	subtitle?: string;
	href: string;
};

export type SearchModuleHits = {
	module: SearchModuleKey;
	total: number;
	items: SearchResult[];
};

export type SearchAccess = (permission: Permission) => boolean;

type SearchLinks = (path?: string) => string;

const RECORD_LIMIT = 5;

const normalized = (value: string): string => value.normalize('NFKC').toLowerCase();

const accessibleModules = ({ can }: { can: SearchAccess }): SearchModule[] =>
	SEARCH_MODULES.filter((module) => module.permission === undefined || can(module.permission));

export const navigationHits = ({
	query,
	can,
	href,
}: {
	query: string;
	can: SearchAccess;
	href: SearchLinks;
}): SearchModuleHits[] => {
	const needle = normalized(query.trim());

	return accessibleModules({ can }).flatMap((module) => {
		if (module.path === undefined) return [];
		if (needle !== '' && !normalized(module.label).includes(needle)) {
			return [];
		}

		return [
			{
				module: module.key,
				total: 1,
				items: [
					{
						id: `page:${module.key}`,
						module: module.key,
						title: module.label,
						subtitle: module.hint,
						href: href(module.path),
					},
				],
			},
		];
	});
};

const memberHits = async ({
	query,
	href,
}: {
	query: string;
	href: SearchLinks;
}): Promise<SearchModuleHits> => {
	const page = await membersApi.list({ page: 1, pageSize: RECORD_LIMIT, search: query });

	return {
		module: 'members',
		total: page.total,
		items: page.items.map((member) => ({
			id: `member:${member.id}`,
			module: 'members',
			title: member.username,
			subtitle: member.email,
			href: `${href(paths.members)}?search=${encodeURIComponent(member.email)}`,
		})),
	};
};

const roleHits = async ({
	query,
	href,
}: {
	query: string;
	href: SearchLinks;
}): Promise<SearchModuleHits> => {
	const page = await rolesApi.list({ page: 1, pageSize: RECORD_LIMIT, search: query });

	return {
		module: 'roles',
		total: page.total,
		items: page.items.map((role) => ({
			id: `role:${role.id}`,
			module: 'roles',
			title: role.name,
			subtitle: role.description === '' ? role.key : role.description,
			href: `${href(paths.roles)}?search=${encodeURIComponent(role.name)}`,
		})),
	};
};

export const recordHits = async ({
	query,
	can,
	href,
}: {
	query: string;
	can: SearchAccess;
	href: SearchLinks;
}): Promise<SearchModuleHits[]> => {
	const sources: Promise<SearchModuleHits>[] = [];
	if (can('member:read')) sources.push(memberHits({ query, href }));
	if (can('role:read')) sources.push(roleHits({ query, href }));

	const settled = await Promise.allSettled(sources);

	return settled.flatMap((outcome) => (outcome.status === 'fulfilled' ? [outcome.value] : []));
};

export const mergeHits = ({ groups }: { groups: SearchModuleHits[] }): SearchModuleHits[] => {
	const byModule = new Map<SearchModuleKey, SearchModuleHits>();

	for (const group of groups) {
		const current = byModule.get(group.module);
		if (current === undefined) {
			byModule.set(group.module, { ...group, items: [...group.items] });
			continue;
		}
		current.total += group.total;
		current.items.push(...group.items);
	}

	return SEARCH_MODULES.flatMap((module) => {
		const hit = byModule.get(module.key);
		return hit === undefined ? [] : [hit];
	});
};
