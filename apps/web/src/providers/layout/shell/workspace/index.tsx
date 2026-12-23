import {
	createWorkspaceSchema,
	randomAvatarDescriptor,
	WORKSPACE_AVATAR_STYLES,
	type CreateWorkspaceInput,
	type Workspace,
} from '@lumo/shared';
import { Check, ChevronDown, Ellipsis, LogOut, Plus, CircleUserRound } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { workspacesApi } from '@/api';
import {
	Avatar,
	AvatarPicker,
	Badge,
	Button,
	Dialog,
	Field,
	Form,
	Input,
	Menu,
	Spinner,
	useForm,
	type MenuEntry,
} from '@/components';
import { useHttp } from '@/hooks';
import { avatarImageUrl, workspaceHref } from '@/lib';
import { paths } from '@/paths';
import { useAuth } from '@/providers/auth';
import { attempt } from '@/providers/edits/store';
import { ThemeToggle } from '@/providers/theme';

const RECENTS_PREFIX = 'lumo:workspace-recents:';

const readRecents = (userId: string): string[] => {
	try {
		const raw = window.localStorage.getItem(`${RECENTS_PREFIX}${userId}`);
		const parsed: unknown = raw === null ? [] : JSON.parse(raw);
		return Array.isArray(parsed)
			? parsed.filter((value): value is string => typeof value === 'string')
			: [];
	} catch {
		return [];
	}
};

const writeRecents = ({ userId, ids }: { userId: string; ids: string[] }): void => {
	try {
		window.localStorage.setItem(`${RECENTS_PREFIX}${userId}`, JSON.stringify(ids));
	} catch {
		// Storage can be unavailable in private or sandboxed contexts; recency is a convenience only.
	}
};

export const WorkspaceSwitcher = () => {
	const navigate = useNavigate();
	const { user, workspace, workspaces, switchWorkspace, logout } = useAuth();
	const [recents, setRecents] = useState<string[]>([]);
	const [allOpen, setAllOpen] = useState(false);
	const [createOpen, setCreateOpen] = useState(false);
	const [createAvatar, setCreateAvatar] = useState(() =>
		randomAvatarDescriptor({ styles: WORKSPACE_AVATAR_STYLES }),
	);
	const [loggingOut, setLoggingOut] = useState(false);
	const logoutStarted = useRef(false);
	const form = useForm();

	useEffect(() => {
		if (user === null) {
			setRecents([]);
			return;
		}

		const stored = readRecents(user.id);
		const current = workspace?.id;
		if (current === undefined || stored[0] === current) {
			setRecents(stored);
			return;
		}

		const next = [current, ...stored.filter((id) => id !== current)].slice(0, 12);
		writeRecents({ userId: user.id, ids: next });
		setRecents(next);
	}, [user, workspace?.id]);

	const recent = useMemo(() => {
		if (workspace === null) return [];

		const byId = new Map(workspaces.map((entry) => [entry.id, entry]));
		const seen = new Set([workspace.id]);
		const ordered: Workspace[] = [];

		for (const id of [...recents, ...workspaces.map((entry) => entry.id)]) {
			if (seen.has(id)) continue;

			const entry = byId.get(id);
			if (entry === undefined) continue;

			seen.add(id);
			ordered.push(entry);
			if (ordered.length === 3) break;
		}

		return ordered;
	}, [recents, workspace, workspaces]);

	const switchTo = (entry: Workspace) => {
		if (workspace === null || entry.id === workspace.id) return;

		attempt(() => {
			void switchWorkspace(entry.id).then(() => {
				setAllOpen(false);
				navigate(workspaceHref({ slug: entry.slug, path: paths.overview }));
			});
		});
	};

	const create = useHttp({
		form,
		endpoint: async (input: CreateWorkspaceInput) => {
			const created = await workspacesApi.create({ ...input, avatar: createAvatar });
			await switchWorkspace(created.id);
			return created;
		},
		successMessage: 'Workspace created',
		onSuccess: (created) => {
			form.reset();
			setCreateOpen(false);
			setAllOpen(false);
			navigate(workspaceHref({ slug: created.slug, path: paths.overview }));
		},
	});

	const openCreate = () => {
		setCreateAvatar(randomAvatarDescriptor({ styles: WORKSPACE_AVATAR_STYLES }));
		setCreateOpen(true);
	};

	const handleLogout = async () => {
		if (logoutStarted.current) return;
		logoutStarted.current = true;
		setLoggingOut(true);
		await logout().catch(() => undefined);
		navigate('/login', { replace: true });
	};

	if (workspace === null) return null;

	const hasMore = workspaces.length > recent.length + 1;
	const role = user?.roles[0];
	const accountHeader =
		user === null ? null : (
			<div data-slot="account-summary" className="flex min-w-0 items-center gap-3 px-3 py-2">
				<Avatar alt={user.username} size="lg" shape="square" src={avatarImageUrl(user.avatar)} />
				<div className="flex min-w-0 flex-1 flex-col gap-0.5">
					<div className="flex min-w-0 items-center gap-2">
						<span className="min-w-0 truncate text-sm font-semibold">{user.username}</span>
						{role !== undefined && (
							<Badge variant="secondary" className="shrink-0 text-[11px] leading-3.5">
								{role.name}
							</Badge>
						)}
						<div className="ms-auto -my-2 flex shrink-0 items-center">
							<ThemeToggle />
						</div>
					</div>
					<span className="min-w-0 truncate text-xs text-muted-foreground">{user.email}</span>
				</div>
			</div>
		);

	const items: MenuEntry[] = [
		...(accountHeader === null
			? []
			: [{ type: 'content', content: accountHeader } satisfies MenuEntry]),
		{
			type: 'content',
			separatorBefore: accountHeader !== null,
			content: (
				<div
					data-slot="workspace-switcher-current"
					className="flex min-w-0 items-center gap-2 px-4 py-2 text-sm leading-4 select-none"
				>
					<Avatar
						alt={workspace.name}
						size="sm"
						shape="square"
						src={avatarImageUrl(workspace.avatar)}
					/>
					<span className="min-w-0 flex-1 truncate">{workspace.name}</span>
					<Check className="size-4 shrink-0 text-foreground" />
				</div>
			),
		},
		...(recent.length === 0
			? []
			: [
					{
						type: 'content',
						separatorBefore: true,
						content: (
							<div className="px-4 py-2 text-xs leading-4 font-medium text-muted-foreground select-none">
								Recent
							</div>
						),
					} satisfies MenuEntry,
					...recent.map((entry): MenuEntry => ({
						label: entry.name,
						icon: (
							<Avatar
								alt={entry.name}
								size="sm"
								shape="square"
								src={avatarImageUrl(entry.avatar)}
							/>
						),
						onClick: () => {
							switchTo(entry);
						},
					})),
				]),
		{
			label: 'New workspace',
			icon: <Plus />,
			onClick: openCreate,
		},
		...(hasMore
			? [
					{
						label: 'View more',
						icon: <Ellipsis />,
						onClick: () => {
							setAllOpen(true);
						},
					} satisfies MenuEntry,
				]
			: []),
		{
			label: 'Profile',
			icon: <CircleUserRound />,
			separatorBefore: true,
			onClick: () => {
				navigate(workspaceHref({ slug: workspace.slug, path: paths.profile }));
			},
		},
		...(user === null
			? []
			: [
					{
						label: loggingOut ? 'Logging out…' : 'Log out',
						icon: loggingOut ? <Spinner size={1} label="Logging out" /> : <LogOut />,
						disabled: loggingOut,
						closeOnClick: false,
						onClick: () => {
							void handleLogout();
						},
					} satisfies MenuEntry,
				]),
	];

	return (
		<>
			<Menu
				side="bottom"
				align="start"
				className="min-w-64"
				trigger={
					<Button
						variant="ghost"
						size="sm"
						className="h-(--sb-row) min-w-0 max-w-full gap-(--sb-gap) px-(--sb-inset)"
						aria-label={`Switch workspace (${workspace.name})`}
					>
						<Avatar
							alt={workspace.name}
							size="sm"
							shape="square"
							src={avatarImageUrl(workspace.avatar)}
						/>
						<span className="min-w-0 truncate text-left">{workspace.name}</span>
						<ChevronDown className="size-(--sb-icon) shrink-0 text-muted-foreground" />
					</Button>
				}
				items={items}
			/>

			<Dialog
				open={allOpen}
				onOpenChange={(next) => {
					setAllOpen(next);
					if (!next) {
						setCreateOpen(false);
						form.reset();
					}
				}}
				title="Workspaces"
				description="Switch between your workspaces or create a new one."
				className="w-lg max-w-[calc(100dvw-2rem)]"
				footer={
					<Button icon={<Plus />} onClick={openCreate}>
						Create workspace
					</Button>
				}
			>
				<div className="flex flex-col gap-2">
					{workspaces.map((entry) => (
						<Button
							key={entry.id}
							variant="ghost"
							pressable={false}
							disabled={entry.id === workspace.id}
							className="h-auto w-full justify-start gap-3 px-2 py-2 whitespace-normal"
							onClick={() => {
								switchTo(entry);
							}}
						>
							<Avatar
								alt={entry.name}
								size="sm"
								shape="square"
								src={avatarImageUrl(entry.avatar)}
							/>
							<span className="flex min-w-0 flex-1 flex-col items-start gap-0.5 text-left">
								<span className="truncate text-sm font-medium">{entry.name}</span>
								<span className="truncate text-xs text-muted-foreground">{entry.slug}</span>
							</span>
							{entry.id === workspace.id && <Badge variant="secondary">Current</Badge>}
						</Button>
					))}
				</div>
			</Dialog>
			<Dialog
				open={createOpen}
				onOpenChange={(next) => {
					setCreateOpen(next);
					if (!next) form.reset();
				}}
				backdropProps={{ className: 'z-[55]' }}
				viewportProps={{ className: 'z-[60]' }}
				title="Create workspace"
				description="You will be its owner. Its handle cannot be changed later."
				footer={
					<>
						<Button
							variant="outline"
							disabled={create.loading}
							onClick={() => setCreateOpen(false)}
						>
							Cancel
						</Button>
						<Button loading={create.loading} onClick={form.submit}>
							Create workspace
						</Button>
					</>
				}
			>
				<Form
					form={form}
					schema={createWorkspaceSchema}
					onSubmit={async (values) => (await create.fetchData(values))?.ok === true}
				>
					<Field name="name" label="Name">
						<Input autoComplete="off" placeholder="Acme" />
					</Field>
					<Field
						name="slug"
						label="Workspace handle"
						description="Lowercase letters, numbers and hyphens. This cannot be changed later."
					>
						<Input autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="acme" />
					</Field>
					<div className="grid gap-2">
						<span className="text-sm font-medium">Avatar</span>
						<AvatarPicker
							styles={WORKSPACE_AVATAR_STYLES}
							shape="square"
							value={createAvatar}
							onChange={setCreateAvatar}
						/>
					</div>
				</Form>
			</Dialog>
		</>
	);
};
