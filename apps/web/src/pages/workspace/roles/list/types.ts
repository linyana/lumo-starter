import type { ListRolesQuery, Role } from '@lumo/shared';
import type { UseInfiniteQueryResult } from '@/hooks';

export type RoleListProps = {
	query: UseInfiniteQueryResult<Role, ListRolesQuery>;
	selectedKey?: string;
	onSelect: (role: Role) => void;
	className?: string;
};
