import { createRoleSchema, DESCRIPTION_MAX, NAME_MAX, type CreateRoleInput } from '@lumo/shared';
import { Link, useNavigate } from 'react-router';
import { rolesApi } from '@/api';
import { Button, Field, Form, Input, Page, useChanged, useForm, useWatch } from '@/components';
import { useHttp } from '@/hooks';
import { workspaceHref } from '@/lib';
import { useAuth } from '@/providers/auth';
import { Capabilities } from './capabilities';
import { counterOf } from './counter';

export const RoleCreatePage = () => {
	const { workspace } = useAuth();
	const navigate = useNavigate();
	const form = useForm();
	const changed = useChanged({ form });

	const name = useWatch<string>({ form, name: 'name' });
	const description = useWatch<string>({ form, name: 'description' });

	const listHref =
		workspace === null ? '/' : workspaceHref({ slug: workspace.slug, path: 'settings/roles' });

	const { fetchData, loading: saving } = useHttp({
		form,
		endpoint: (input: CreateRoleInput) => rolesApi.create(input),
		successMessage: 'Role created',
		onSuccess: () => {
			navigate(listHref);
		},
	});

	return (
		<Page
			breadcrumb={
				<Link to={listHref} className="underline-offset-4 hover:underline">
					Roles
				</Link>
			}
			title="Add role"
			description="A role is a named set of permissions. Changes reach everyone holding it on their next request."
			actions={
				<>
					<Button variant="outline" disabled={saving} onClick={() => navigate(listHref)}>
						Cancel
					</Button>
					<Button
						disabled={!changed}
						focusableWhenDisabled={!changed}
						loading={saving}
						onClick={form.submit}
					>
						Create role
					</Button>
				</>
			}
		>
			<Form form={form} schema={createRoleSchema} onSubmit={(values) => fetchData(values)}>
				<section className="space-y-3 rounded-lg border border-border bg-card p-4">
					<Field
						name="name"
						label="Name"
						description="What people see. Its key is derived once and never changes."
					>
						<div className="relative">
							<Input autoComplete="off" maxLength={NAME_MAX} classNames={{ input: 'pe-16' }} />
							{counterOf({ value: name, max: NAME_MAX })}
						</div>
					</Field>

					<Field
						name="description"
						label="Description"
						description="Optional. Say what this role is for, so the next person does not have to guess."
					>
						<div className="relative">
							<Input
								autoComplete="off"
								maxLength={DESCRIPTION_MAX}
								classNames={{ input: 'pe-20' }}
							/>
							{counterOf({ value: description, max: DESCRIPTION_MAX })}
						</div>
					</Field>
				</section>

				<section className="space-y-3 rounded-lg border border-border bg-card p-4">
					<div>
						<h2 className="text-sm font-medium">Permissions</h2>
						<p className="text-xs text-muted-foreground">
							Columns group capabilities; every box is one permission. An indented box refines the
							one above it and implies it, so it can never be held alone.
						</p>
					</div>

					<Field name="permissions">
						<Capabilities disabled={saving} />
					</Field>
				</section>
			</Form>
		</Page>
	);
};
