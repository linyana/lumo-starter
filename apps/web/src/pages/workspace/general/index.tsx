import { updateWorkspaceSchema } from '@lumo/shared';
import { useEffect, useState } from 'react';
import { AvatarDialog, Field, Form, Input, SettingsGroup, useForm } from '@/components';
import { useHttp } from '@/hooks';
import { WORKSPACE_AVATAR_STYLES } from '@/lib';
import { useAuth } from '@/providers/auth';

export const WorkspaceGeneralPage = () => {
	const { workspace, updateWorkspace } = useAuth();
	const form = useForm();
	const [avatar, setAvatar] = useState<string | undefined>(workspace?.avatar);

	const autosave = useHttp({
		endpoint: updateWorkspace,
		successMessage: 'Workspace saved',
		form,
	});
	const saveAvatar = useHttp({ endpoint: (next: string) => updateWorkspace({ avatar: next }) });

	useEffect(() => {
		if (workspace !== null) setAvatar(workspace.avatar);
	}, [workspace?.avatar]);

	if (workspace === null) return null;

	const changeAvatar = (next: string) => {
		const previous = avatar;
		setAvatar(next);

		void saveAvatar.fetchData(next).then((result) => {
			if (result !== null && !result.ok) setAvatar(previous);
		});
	};

	return (
		<Form
			form={form}
			schema={updateWorkspaceSchema}
			initial={{ name: workspace.name }}
			autosave={autosave}
		>
			<SettingsGroup
				title="General"
				items={[
					{
						title: 'Avatar',
						description: 'Pick a preset or shuffle for a new set.',
						width: 'auto',
						content: (
							<AvatarDialog
								styles={WORKSPACE_AVATAR_STYLES}
								shape="square"
								value={avatar}
								loading={saveAvatar.loading}
								title="Workspace avatar"
								description="Pick a preset or shuffle for a new set."
								onChange={changeAvatar}
							/>
						),
					},
					{
						title: 'Name',
						description: 'How this workspace appears across the app.',
						width: 'wide',
						content: (
							<Field name="name">
								<Input autoComplete="off" placeholder="Acme" />
							</Field>
						),
					},
				]}
			/>
		</Form>
	);
};
