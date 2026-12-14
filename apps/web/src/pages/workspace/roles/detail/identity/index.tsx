import { updateRoleSchema, type Role, type UpdateRoleInput } from '@lumo/shared';
import { rolesApi } from '@/api';
import { Button, Dialog, Form, useForm } from '@/components';
import { useHttp } from '@/hooks';
import { RoleIdentityFields } from '../../common/identity-fields';

const identitySchema = updateRoleSchema.pick({ name: true, description: true });

type IPropsType = {
	role: Role;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onSaved: (role: Role) => void;
};

export const RoleIdentityDialog = ({ role, open, onOpenChange, onSaved }: IPropsType) => {
	const form = useForm();

	const { fetchData, loading } = useHttp({
		form,
		endpoint: (input: UpdateRoleInput) =>
			rolesApi.update({
				id: role.id,
				// The form prunes an emptied description, and clearing it is an edit like any other.
				input: { name: input.name, description: input.description ?? '' },
			}),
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
					<RoleIdentityFields form={form} />
				</div>
			</Form>
		</Dialog>
	);
};
