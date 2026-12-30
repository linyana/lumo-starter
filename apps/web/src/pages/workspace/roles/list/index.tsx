import { PERMISSION_KEYS, type Role } from '@lumo/shared';
import { Search } from 'lucide-react';
import pluralize from 'pluralize';
import { Button, Card, Field, Form, Input, List } from '@/components';
import type { ListRolesQuery } from '@lumo/shared';
import type { UseInfiniteQueryResult } from '@/hooks';
import { cn } from '@/lib/utils';
import { RoleOrigin } from '../common/origin';

type IPropsType = {
	query: UseInfiniteQueryResult<Role, ListRolesQuery>;
	selectedKey?: string;
	onSelect: (role: Role) => void;
	className?: string;
};

const RoleCard = ({ role, selected }: { role: Role; selected: boolean }) => (
	<Card
		size="sm"
		hoverable
		selected={selected}
		title={role.name}
		description={
			<span className="line-clamp-1">
				{role.description === '' ? 'No description yet.' : role.description}
			</span>
		}
		action={<RoleOrigin system={role.system} />}
		classNames={{ title: 'min-w-0 truncate', header: 'gap-1' }}
	>
		<span className="text-xs tabular-nums text-muted-foreground">
			{role.permissions.length} of {PERMISSION_KEYS.length} permissions
		</span>
	</Card>
);

export const RoleList = ({ query, selectedKey, onSelect, className }: IPropsType) => (
	<div className={cn('flex min-h-0 min-w-0 flex-col gap-2', className)}>
		<Form form={query.form} initial={query.opened} onChange={query.write} settle={300}>
			<Field name="search">
				<Input
					icon={<Search />}
					type="search"
					placeholder="Search roles"
					aria-label="Search roles"
					clearable
				/>
			</Field>
		</Form>

		<div className="flex min-h-5 items-center justify-between gap-2 px-1">
			<span className="text-xs tabular-nums text-muted-foreground">
				{pluralize('role', query.total, true)}
			</span>
			{query.narrowed && (
				<Button variant="ghost" size="xs" onClick={query.clearFilters}>
					Clear
				</Button>
			)}
		</div>

		<List
			list={query}
			itemStyle="plain"
			gap={8}
			rowKey={(role) => role.id}
			itemRender={({ item, selected }) => <RoleCard role={item} selected={selected} />}
			rowHeight={116}
			selectedKey={selectedKey}
			onSelect={onSelect}
			rowLabel={(role) => role.name}
			className="min-h-0 flex-1 lg:-me-4"
			classNames={{ viewport: 'lg:pe-4.5' }}
			infinite={{
				hasMore: query.hasMore,
				loading: query.loadingMore,
				onLoadMore: query.loadMore,
				end: <span className="tabular-nums">All {query.total} roles loaded</span>,
			}}
		/>
	</div>
);
