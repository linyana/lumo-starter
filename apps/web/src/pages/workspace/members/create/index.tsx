import { createMemberSchema, type RoleRef } from '@lumo/shared';
import { useMemo, useState } from 'react';
import { membersApi } from '@/api';
import { Button, Dialog, Field, Form, Input, Select, useForm } from '@/components';
import { useHttp } from '@/hooks';

type IPropsType = {
	roles: readonly RoleRef[];
	rolesLoading: boolean;
	onCreated: () => void;
};

export const CreateMember = ({ roles: assignable, rolesLoading, onCreated }: IPropsType) => {
	const [open, setOpen] = useState(false);
	const form = useForm();
	const chooseRoles = assignable.length > 1;
	const options = useMemo(
		() => assignable.map((role) => ({ value: role.key, label: role.name })),
		[assignable],
	);

	const { loading, fetchData } = useHttp({
		form,
		endpoint: membersApi.create,
		successMessage: 'Member added',
		onSuccess: () => {
			setOpen(false);
			onCreated();
		},
	});

	return (
		<Dialog
			open={open}
			onOpenChange={setOpen}
			trigger={
				<Button variant="primary" size="sm">
					Add member
				</Button>
			}
			title="New member"
			description="They sign in with this email and the password you set."
			footer={
				<>
					<Button variant="outline" disabled={loading} onClick={() => setOpen(false)}>
						Cancel
					</Button>
					<Button loading={loading} onClick={form.submit}>
						Add member
					</Button>
				</>
			}
		>
			<Form form={form} schema={createMemberSchema} onSubmit={fetchData}>
				<Field
					name="username"
					label="Username"
					description="3–32 characters: lowercase letters, numbers and underscores."
				>
					<Input autoComplete="off" autoCapitalize="none" spellCheck={false} />
				</Field>

				<Field name="email" label="Email">
					<Input type="email" autoComplete="off" />
				</Field>

				<Field
					name="password"
					label="Initial password"
					description="At least 8 characters, mixing letters and numbers."
				>
					<Input type="password" autoComplete="new-password" />
				</Field>

				{chooseRoles ? (
					<Field
						name="roles"
						label="Roles"
						description="Leave empty to start them on the base role."
					>
						<Select<string>
							multiple
							options={options}
							loading={loading || rolesLoading}
							ariaLabel="Roles"
							placeholder="Select roles"
							clearable
						/>
					</Field>
				) : (
					<div className="flex flex-col gap-1">
						<p className="text-sm font-medium">Roles</p>
						<p className="text-sm text-muted-foreground">
							{rolesLoading
								? 'Loading the roles you may assign…'
								: assignable.length === 0
									? 'You cannot assign a role here. Ask an owner to add this person.'
									: `${assignable[0]?.name ?? 'Member'} — you cannot choose roles, so this member joins on the base role.`}
						</p>
					</div>
				)}
			</Form>
		</Dialog>
	);
};
