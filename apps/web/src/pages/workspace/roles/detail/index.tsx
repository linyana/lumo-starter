import type { Role } from '@lumo/shared';
import { RolePermissions } from './permissions';

type IPropsType = {
	role: Role | null;
	onSaved: (role: Role) => void;
	onDeleted: () => void;
};

export const RoleDetail = ({ role, onSaved, onDeleted }: IPropsType) =>
	role === null ? (
		<div className="grid h-full min-h-48 place-items-center rounded-lg border border-dashed p-6 text-center">
			<div className="space-y-1">
				<p className="text-sm font-medium">No role selected</p>
				<p className="text-sm text-muted-foreground">
					Pick a role on the left to see what it grants.
				</p>
			</div>
		</div>
	) : (
		<RolePermissions key={role.id} role={role} onSaved={onSaved} onDeleted={onDeleted} />
	);
