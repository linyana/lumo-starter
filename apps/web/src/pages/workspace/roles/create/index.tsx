import { createRoleSchema, type CreateRoleInput } from '@lumo/shared';
import { Link, useNavigate } from 'react-router';
import { rolesApi } from '@/api';
import { Button, Field, Form, Page, useChanged, useForm } from '@/components';
import { useHttp } from '@/hooks';
import { paths } from '@/paths';
import { useWorkspaceHref } from '@/providers/auth';
import { Capabilities } from '../common/capabilities';
import { RoleIdentityFields } from '../common/identity-fields';

export const RoleCreatePage = () => {
	const navigate = useNavigate();
	const href = useWorkspaceHref();
	const form = useForm();
	const changed = useChanged({ form });

	const listHref = href(paths.roles);

	/** Both ways out drop the draft first, or the guard would refuse the navigation they are for. */
	const leave = (): void => {
		form.reset();
		navigate(listHref);
	};

	const { fetchData, loading: saving } = useHttp({
		form,
		endpoint: (input: CreateRoleInput) => rolesApi.create(input),
		successMessage: 'Role created',
		onSuccess: leave,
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
					<Button variant="outline" disabled={saving} onClick={leave}>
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
			<Form
				form={form}
				schema={createRoleSchema}
				guard={{ hint: 'New role', save: null }}
				onSubmit={(values) => fetchData(values)}
			>
				<section className="space-y-3 rounded-lg border border-border bg-card p-4">
					<RoleIdentityFields form={form} />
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
