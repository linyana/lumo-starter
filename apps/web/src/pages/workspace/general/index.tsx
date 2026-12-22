import { updateWorkspaceSchema } from '@lumo/shared';
import { Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
	Avatar,
	AvatarPicker,
	Button,
	Dialog,
	Field,
	Form,
	Input,
	SettingsGroup,
	useForm,
} from '@/components';
import { useHttp } from '@/hooks';
import { avatarImageUrl, WORKSPACE_AVATAR_STYLES, cn } from '@/lib';
import { useAuth } from '@/providers/auth';

export const WorkspaceGeneralPage = () => {
	const { workspace, updateWorkspace } = useAuth();
	const form = useForm();
	const [avatar, setAvatar] = useState<string | undefined>(workspace?.avatar);
	const [open, setOpen] = useState(false);
	const [draft, setDraft] = useState<string | undefined>(avatar);
	const [pending, setPending] = useState(false);
	const requested = useRef<string | null>(null);

	const autosave = useHttp({
		endpoint: updateWorkspace,
		successMessage: 'Workspace saved',
		form,
	});
	const saveAvatar = useHttp({ endpoint: (next: string) => updateWorkspace({ avatar: next }) });

	useEffect(() => {
		if (workspace !== null) setAvatar(workspace.avatar);
	}, [workspace?.avatar]);

	useEffect(() => {
		if (!pending || saveAvatar.loading) return;

		const frame = requestAnimationFrame(() => {
			setPending(false);
			if (avatar === requested.current) setOpen(false);
		});

		return () => cancelAnimationFrame(frame);
	}, [pending, saveAvatar.loading, avatar]);

	if (workspace === null) return null;

	const saving = saveAvatar.loading || pending;
	const changed = draft !== undefined && draft !== avatar;

	const changeAvatar = (next: string) => {
		const previous = avatar;
		setAvatar(next);

		void saveAvatar.fetchData(next).then((result) => {
			if (result !== null && !result.ok) setAvatar(previous);
		});
	};

	const openDialog = (): void => {
		setDraft(avatar);
		setOpen(true);
	};

	const saveDraft = (): void => {
		if (draft === undefined || !changed) return;
		requested.current = draft;
		setPending(true);
		changeAvatar(draft);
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
							<>
								<Button
									variant="ghost"
									size="lg"
									aria-label="Change avatar"
									aria-busy={saving || undefined}
									disabled={saving}
									className="group"
									onClick={openDialog}
									icon={
										<span className="relative grid place-items-center">
											<Avatar alt="" shape="square" size="lg" src={avatarImageUrl(avatar)} />
											<span
												aria-hidden="true"
												className={cn(
													'absolute inset-0 grid place-items-center rounded-md bg-black/45 text-white',
													'transition-opacity duration-(--duration-state)',
													'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
												)}
											>
												<Pencil />
											</span>
										</span>
									}
								/>
								<Dialog
									open={open}
									onOpenChange={(next) => {
										setOpen(next);
										if (!next) setPending(false);
									}}
									title="Workspace avatar"
									description="Pick a preset or shuffle for a new set."
									className="w-[34rem] max-w-[calc(100dvw-2rem)]"
									classNames={{
										content: 'gap-0 py-0',
										header: 'border-b bg-muted/35 px-6 py-5',
										body: 'px-6 py-5',
										footer: 'border-t bg-muted/20 px-6 py-4',
									}}
									footer={
										<>
											<Button variant="outline" disabled={saving} onClick={() => setOpen(false)}>
												Cancel
											</Button>
											<Button loading={saving} disabled={!changed || saving} onClick={saveDraft}>
												Save
											</Button>
										</>
									}
								>
									<AvatarPicker
										styles={WORKSPACE_AVATAR_STYLES}
										shape="square"
										value={draft}
										loading={saving}
										onChange={setDraft}
									/>
								</Dialog>
							</>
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
