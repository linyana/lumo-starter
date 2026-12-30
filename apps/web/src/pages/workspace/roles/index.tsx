import type { Role } from '@lumo/shared';
import { Plus } from 'lucide-react';
import { Link } from 'react-router';
import { rolesApi } from '@/api';
import { Button, Separator } from '@/components';
import { paths } from '@/paths';
import { useWorkspaceHref } from '@/providers/auth';
import { useInfiniteQuery, useListSelection } from '@/hooks';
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
	const selection = useListSelection({ list: query });

	const shown = selection.item ?? query.items[0] ?? null;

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

	const select = (role: Role): void => {
		attempt(() => selection.select(role));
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
					onSaved={selection.save}
					onDeleted={() => {
						selection.clear();
						query.reload();
					}}
				/>
			</section>
		</div>
	);
};

export { RoleCreatePage } from './create';
