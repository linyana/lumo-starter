import {
	PERMISSION_KEYS,
	allows,
	updateRoleSchema,
	type Permission,
	type Role,
	type UpdateRoleInput,
} from '@lumo/shared';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { rolesApi } from '@/api';
import { Button, Field, Form, useForm, useWatch } from '@/components';
import { useHttp } from '@/hooks';
import { useAccess } from '@/providers/access';
import { Can } from '@/providers/auth';
import { DeleteRole } from '../../delete';
import { Capabilities } from '../../common/capabilities';
import { RoleOrigin } from '../../common/origin';
import { RoleIdentityDialog } from '../identity';

const permissionsSchema = updateRoleSchema.pick({ permissions: true });

type IPropsType = {
	role: Role;
	onSaved: (role: Role) => void;
	onDeleted: () => void;
};

export const RoleEditor = ({ role, onSaved, onDeleted }: IPropsType) => {
	const grant = useAccess();
	const form = useForm();
	const [renaming, setRenaming] = useState(false);
	const [deleting, setDeleting] = useState(false);

	const permissions = useWatch<Permission[]>({ form, name: 'permissions' }) ?? [];

	// A system role belongs to the code, and a reader without `role:update` gets the same page.
	const locked = role.system || !allows({ condition: { permission: 'role:update' }, grant });

	const rebase = (saved: Role): void => {
		form.seed({ permissions: saved.permissions });
		form.notify();
		onSaved(saved);
	};

	const { fetchData, loading: saving } = useHttp({
		form,
		endpoint: (input: UpdateRoleInput) => rolesApi.update({ id: role.id, input }),
		successMessage: 'Permissions saved',
		onSuccess: rebase,
	});

	return (
		<Form
			form={form}
			schema={permissionsSchema}
			initial={{ permissions: role.permissions }}
			guard={{ hint: `Role “${role.name}”`, busy: saving }}
			onSubmit={(values) => fetchData(values)}
		>
			<div className="space-y-4">
				<header className="space-y-1">
					<div className="flex flex-wrap items-start justify-between gap-3">
						<div className="flex min-w-0 flex-wrap items-center gap-2">
							<h2 className="truncate text-lg font-semibold">{role.name}</h2>
							<RoleOrigin system={role.system} />
							<span className="font-mono text-xs text-muted-foreground">{role.key}</span>
							{!locked && (
								<Button
									variant="ghost"
									size="icon-xs"
									icon={<Pencil />}
									aria-label={`Edit ${role.name}`}
									onClick={() => setRenaming(true)}
								/>
							)}
						</div>

						{!locked && (
							<Can access={{ permission: 'role:delete' }}>
								<Button
									variant="ghost"
									color="destructive"
									size="icon-sm"
									icon={<Trash2 />}
									aria-label={`Delete ${role.name}`}
									onClick={() => setDeleting(true)}
								/>
							</Can>
						)}
					</div>

					<p className="text-sm text-muted-foreground">
						{locked
							? 'Defined in code, so it can only be read here.'
							: role.description === ''
								? 'No description yet.'
								: role.description}
					</p>
				</header>

				<section className="space-y-2">
					<div className="flex items-baseline gap-2">
						<h3 className="text-sm font-medium">Permissions</h3>
						<p className="text-xs tabular-nums text-muted-foreground">
							{permissions.length} of {PERMISSION_KEYS.length} granted
						</p>
					</div>

					<Field name="permissions">
						<Capabilities disabled={locked || saving} />
					</Field>
				</section>
			</div>

			{renaming && (
				<RoleIdentityDialog role={role} open onOpenChange={setRenaming} onSaved={onSaved} />
			)}

			{deleting && (
				<DeleteRole role={role} closePanel={() => setDeleting(false)} reload={onDeleted} />
			)}
		</Form>
	);
};
