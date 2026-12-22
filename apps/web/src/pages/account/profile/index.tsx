import { updateProfileSchema } from '@lumo/shared';
import { useEffect, useState } from 'react';
import { AvatarDialog, Field, Form, Input, SettingsGroup, useForm } from '@/components';
import { useHttp } from '@/hooks';
import { USER_AVATAR_STYLES } from '@/lib';
import { useAuth } from '@/providers/auth';

export const ProfilePage = () => {
	const { user, updateProfile } = useAuth();
	const form = useForm();
	const [avatar, setAvatar] = useState<string | undefined>(user?.avatar);

	const autosave = useHttp({ endpoint: updateProfile, successMessage: 'Profile saved', form });
	const saveAvatar = useHttp({ endpoint: (next: string) => updateProfile({ avatar: next }) });

	useEffect(() => {
		if (user !== null) setAvatar(user.avatar);
	}, [user?.avatar]);

	if (user === null) return null;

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
			schema={updateProfileSchema}
			initial={{ username: user.username, email: user.email }}
			autosave={autosave}
		>
			<SettingsGroup
				title="Profile"
				items={[
					{
						title: 'Avatar',
						description: 'Pick a preset or shuffle for a new set.',
						width: 'auto',
						content: (
							<AvatarDialog
								styles={USER_AVATAR_STYLES}
								value={avatar}
								loading={saveAvatar.loading}
								title="Profile avatar"
								description="Pick a preset or shuffle for a new set."
								onChange={changeAvatar}
							/>
						),
					},
					{
						title: 'Username',
						description: '3–32 characters: lowercase letters, numbers and underscores.',
						width: 'wide',
						content: (
							<Field name="username">
								<Input autoComplete="username" autoCapitalize="none" spellCheck={false} />
							</Field>
						),
					},
					{
						title: 'Email',
						description: 'The address you sign in with.',
						width: 'wide',
						content: (
							<Field name="email">
								<Input type="email" autoComplete="email" />
							</Field>
						),
					},
				]}
			/>
		</Form>
	);
};
