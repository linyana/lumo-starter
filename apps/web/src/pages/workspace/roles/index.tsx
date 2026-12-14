import type { Role } from '@lumo/shared';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { rolesApi } from '@/api';
import { Button, Separator } from '@/components';
import { useInfiniteQuery } from '@/hooks';
import { paths } from '@/paths';
import { Can, useWorkspaceHref } from '@/providers/auth';
import { attempt } from '@/providers/edits';
import { RoleDetail } from './detail';
import { RoleList } from './list';

export const RolesPage = () => {
	const href = useWorkspaceHref();
	const query = useInfiniteQuery({ fetcher: rolesApi.list });
	const [opened, setOpened] = useState<Role | null>(null);

	const shown = opened ?? query.items[0] ?? null;

	// The panel keeps what it has open when the list is filtered; only a click moves it.
	useEffect(() => {
		if (opened === null) return;

		const fresh = query.items.find((role) => role.id === opened.id);
		if (fresh !== undefined) setOpened(fresh);
	}, [opened, query.items]);

	const select = (role: Role): void => {
		if (role.id === opened?.id) return;

		attempt(() => setOpened(role));
	};

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col gap-4 lg:flex-row">
			<aside className="flex h-[60vh] min-h-0 w-full shrink-0 flex-col gap-3 lg:h-auto lg:w-88">
				<header className="space-y-1">
					<div className="flex items-start justify-between gap-2">
						<h1 className="min-w-0 truncate text-xl font-semibold">Roles</h1>

						<Can access={{ permission: 'role:create' }}>
							<Button
								size="sm"
								icon={<Plus />}
								nativeButton={false}
								render={<Link to={href(paths.roleCreate)} />}
							>
								New role
							</Button>
						</Can>
					</div>
					<p className="text-sm text-muted-foreground">
						A role is a named set of permissions. Everyone holds at least one.
					</p>
				</header>

				<RoleList
					query={query}
					selectedKey={shown?.id}
					onSelect={select}
					className="min-h-0 flex-1"
				/>
			</aside>

			<Separator orientation="vertical" className="hidden lg:block" />

			<section className="min-h-0 min-w-0 flex-1 overflow-y-auto">
				<RoleDetail
					role={shown}
					onSaved={(saved) =>
						query.replaceItem({ match: (role) => role.id === saved.id, item: saved })
					}
					onDeleted={() => {
						setOpened(null);
						query.reload();
					}}
				/>
			</section>
		</div>
	);
};

export { RoleCreatePage } from './create';
