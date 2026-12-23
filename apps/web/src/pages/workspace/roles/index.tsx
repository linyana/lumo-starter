import type { Role } from '@lumo/shared';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { rolesApi } from '@/api';
import { Button, Separator } from '@/components';
import { paths } from '@/paths';
import { useWorkspaceHref } from '@/providers/auth';
import { useInfiniteQuery } from '@/hooks';
import { scrollFrame } from '@/lib/surface';
import { cn } from '@/lib/utils';
import { Can } from '@/providers/auth';

import { attempt } from '@/providers/edits/store';
import { useLayoutHeader } from '@/providers/layout';
import { RoleDetail } from './detail';
import { RoleList } from './list';

export const RolesPage = () => {
	const query = useInfiniteQuery({ fetcher: rolesApi.list });
	const href = useWorkspaceHref();
	const [opened, setOpened] = useState<Role | null>(null);

	const shown = opened ?? query.items[0] ?? null;

	useLayoutHeader({
		actions: (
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
		),
	});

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
		<div className="flex h-full min-h-0 flex-col gap-4 contain-[size] lg:flex-row">
			<aside className="flex h-3/5 min-h-0 w-full shrink-0 flex-col gap-3 lg:h-auto lg:w-88">
				<RoleList
					query={query}
					selectedKey={shown?.id}
					onSelect={select}
					className="min-h-0 flex-1"
				/>
			</aside>

			<Separator orientation="vertical" className="hidden lg:block" />

			<section className={cn('min-h-0 min-w-0 flex-1', scrollFrame)}>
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
