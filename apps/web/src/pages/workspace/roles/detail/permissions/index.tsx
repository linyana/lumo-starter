import {
	PERMISSION_KEYS,
	allows,
	updateRoleSchema,
	type Permission,
	type Role,
	type UpdateRoleInput,
} from '@lumo/shared';
import { PencilLine, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { rolesApi } from '@/api';
import {
	ActionBar,
	Button,
	Card,
	Field,
	Form,
	RollNumber,
	useChanged,
	useForm,
	useWatch,
} from '@/components';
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

export const RolePermissions = ({ role, onSaved, onDeleted }: IPropsType) => {
	const grant = useAccess();
	const form = useForm();
	const [renaming, setRenaming] = useState(false);
	const [deleting, setDeleting] = useState(false);

	const permissions = useWatch<Permission[]>({ form, name: 'permissions' }) ?? [];
	const changed = useChanged({ form });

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
		onSuccess: rebase,
	});

	return (
		<Form
			form={form}
			schema={permissionsSchema}
			initial={{ permissions: role.permissions }}
			guard={{ hint: `Role “${role.name}”`, success: 'Permissions saved' }}
			onSubmit={async (values) => (await fetchData(values))?.ok === true}
		>
			<div className="space-y-5">
				<Card>
					<div className="flex flex-wrap items-start justify-between gap-4">
						<div className="min-w-0 space-y-2">
							<div className="flex min-w-0 flex-wrap items-center gap-2">
								<h2 className="truncate text-xl font-semibold tracking-tight">{role.name}</h2>
								<RoleOrigin system={role.system} />
							</div>
							<p className="max-w-2xl text-sm text-muted-foreground">
								{locked
									? 'Defined in code, so it can only be read here.'
									: role.description === ''
										? 'No description added yet.'
										: role.description}
							</p>
						</div>

						{!locked && (
							<div className="flex shrink-0 items-center gap-2">
								<Button
									variant="ghost"
									size="icon"
									icon={<PencilLine />}
									aria-label={`Edit ${role.name}`}
									onClick={() => setRenaming(true)}
								/>
								<Can access={{ permission: 'role:delete' }}>
									<Button
										variant="ghost"
										color="destructive"
										size="icon"
										icon={<Trash2 />}
										aria-label={`Delete ${role.name}`}
										onClick={() => setDeleting(true)}
									/>
								</Can>
							</div>
						)}
					</div>
				</Card>

				<section>
					<Field name="permissions">
						<Capabilities
							disabled={locked || saving}
							toolbarStart={
								<div className="space-y-0.5">
									<h3 className="text-sm font-semibold">Permissions</h3>
									<p className="text-xs text-muted-foreground" aria-live="polite">
										<RollNumber value={permissions.length} /> of {PERMISSION_KEYS.length} granted
									</p>
								</div>
							}
						/>
					</Field>
				</section>
			</div>

			<ActionBar visible={changed}>
				<p className="min-w-0 truncate text-sm">
					Unsaved changes <span className="text-muted-foreground">· Role permissions</span>
				</p>
				<div className="ms-auto flex items-center gap-2">
					<Button variant="ghost" size="sm" disabled={saving} onClick={() => form.reset()}>
						Discard
					</Button>
					<Button size="sm" loading={saving} onClick={form.submit}>
						Save changes
					</Button>
				</div>
			</ActionBar>

			{renaming && (
				<RoleIdentityDialog role={role} open onOpenChange={setRenaming} onSaved={onSaved} />
			)}

			{deleting && (
				<DeleteRole role={role} closePanel={() => setDeleting(false)} reload={onDeleted} />
			)}
		</Form>
	);
};
