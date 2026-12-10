import {
	DESCRIPTION_MAX,
	NAME_MAX,
	PERMISSION_KEYS,
	allows,
	updateRoleSchema,
	type Permission,
	type Role,
	type UpdateRoleInput,
} from '@lumo/shared';
import { Pencil, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { rolesApi } from '@/api';
import {
	Badge,
	Button,
	Dialog,
	Field,
	Form,
	Input,
	useChanged,
	useForm,
	useWatch,
} from '@/components';
import { useHttp } from '@/hooks';
import { useAccess } from '@/providers/access';
import { Can } from '@/providers/auth';
import { DeleteRole } from '../delete';
import { Capabilities } from '../form/capabilities';

const identitySchema = updateRoleSchema.pick({ name: true, description: true });

const permissionsSchema = updateRoleSchema.pick({ permissions: true });

type IPropsType = {
	role: Role | null;
	onSaved: (role: Role) => void;
	onDeleted: () => void;
	onDirtyChange: (dirty: boolean) => void;
};

export const RoleDetail = ({ role, onSaved, onDeleted, onDirtyChange }: IPropsType) =>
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
		<RoleEditor
			key={role.id}
			role={role}
			onSaved={onSaved}
			onDeleted={onDeleted}
			onDirtyChange={onDirtyChange}
		/>
	);

type EditorProps = {
	role: Role;
	onSaved: (role: Role) => void;
	onDeleted: () => void;
	onDirtyChange: (dirty: boolean) => void;
};

const RoleEditor = ({ role, onSaved, onDeleted, onDirtyChange }: EditorProps) => {
	const grant = useAccess();
	const form = useForm();
	const changed = useChanged({ form });
	const [renaming, setRenaming] = useState(false);
	const [deleting, setDeleting] = useState(false);

	const permissions = useWatch<Permission[]>({ form, name: 'permissions' }) ?? [];

	// A system role belongs to the code, and a reader without `role:update` gets the same page.
	const locked = role.system || !allows({ condition: { permission: 'role:update' }, grant });

	const keepPermissions = (saved: Role): void => {
		form.seed({ permissions: saved.permissions });
		form.notify();
		onSaved(saved);
	};

	const { fetchData, loading: saving } = useHttp({
		form,
		endpoint: ({ permissions: next }: { permissions: Permission[] }) =>
			rolesApi.update({
				id: role.id,
				input: { name: role.name, description: role.description, permissions: next },
			}),
		successMessage: 'Permissions saved',
		onSuccess: keepPermissions,
	});

	useEffect(() => {
		onDirtyChange(changed);
	}, [changed, onDirtyChange]);

	return (
		<Form
			form={form}
			schema={permissionsSchema}
			initial={{ permissions: role.permissions }}
			onSubmit={(values) => fetchData(values)}
		>
			<div className="space-y-4">
				<header className="space-y-1">
					<div className="flex flex-wrap items-start justify-between gap-3">
						<div className="flex min-w-0 flex-wrap items-center gap-2">
							<h2 className="truncate text-lg font-semibold">{role.name}</h2>
							{role.system ? (
								<Badge variant="outline" color="neutral">
									From code
								</Badge>
							) : (
								<Badge variant="soft" color="info">
									This workspace
								</Badge>
							)}
							<span className="font-mono text-xs text-muted-foreground">{role.key}</span>
							{!locked && (
								<Can access={{ permission: 'role:update' }}>
									<Button
										variant="ghost"
										size="icon-xs"
										icon={<Pencil />}
										aria-label={`Edit ${role.name}`}
										onClick={() => setRenaming(true)}
									/>
								</Can>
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
					<div className="flex flex-wrap items-center justify-between gap-2">
						<div className="flex items-baseline gap-2">
							<h3 className="text-sm font-medium">Permissions</h3>
							<p className="text-xs tabular-nums text-muted-foreground">
								{permissions.length} of {PERMISSION_KEYS.length} granted
							</p>
						</div>

						{!locked && (
							<div className="flex items-center gap-2">
								<Button
									variant="ghost"
									size="sm"
									disabled={!changed || saving}
									focusableWhenDisabled={!changed}
									onClick={() => form.reset()}
								>
									Discard
								</Button>
								<Button
									size="sm"
									disabled={!changed}
									focusableWhenDisabled={!changed}
									loading={saving}
									onClick={form.submit}
								>
									Save
								</Button>
							</div>
						)}
					</div>

					<Field name="permissions">
						<Capabilities disabled={locked || saving} />
					</Field>
				</section>
			</div>

			{renaming && (
				<RoleIdentityDialog
					role={role}
					permissions={permissions}
					open
					onOpenChange={setRenaming}
					onSaved={keepPermissions}
				/>
			)}

			{deleting && (
				<DeleteRole role={role} closePanel={() => setDeleting(false)} reload={onDeleted} />
			)}
		</Form>
	);
};

type IdentityProps = {
	role: Role;
	permissions: Permission[];
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onSaved: (role: Role) => void;
};

const RoleIdentityDialog = ({ role, permissions, open, onOpenChange, onSaved }: IdentityProps) => {
	const form = useForm();

	const { fetchData, loading } = useHttp({
		form,
		endpoint: (input: { name: string; description: string }) => {
			const patch: UpdateRoleInput = { ...input, permissions };
			return rolesApi.update({ id: role.id, input: patch });
		},
		successMessage: 'Role saved',
		onSuccess: (saved) => {
			onSaved(saved);
			onOpenChange(false);
		},
	});

	return (
		<Dialog
			open={open}
			onOpenChange={onOpenChange}
			title="Edit role"
			description="The key stays the same. Everyone holding it sees the new name on their next request."
			footer={
				<>
					<Button variant="outline" disabled={loading} onClick={() => onOpenChange(false)}>
						Cancel
					</Button>
					<Button loading={loading} onClick={form.submit}>
						Save
					</Button>
				</>
			}
		>
			<Form
				form={form}
				schema={identitySchema}
				initial={{ name: role.name, description: role.description }}
				onSubmit={(values) => fetchData(values)}
			>
				<div className="space-y-3">
					<Field name="name" label="Name" description="What people see. The key stays the same.">
						<Input autoComplete="off" maxLength={NAME_MAX} />
					</Field>

					<Field name="description" label="Description" description="Optional.">
						<Input autoComplete="off" maxLength={DESCRIPTION_MAX} />
					</Field>
				</div>
			</Form>
		</Dialog>
	);
};
