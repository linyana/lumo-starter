import { Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { rolesApi } from '@/api';
import { AlertDialog, Button, Separator, Spinner } from '@/components';
import { useInfiniteQuery } from '@/hooks';
import { workspaceHref } from '@/lib';
import { Can, useAuth } from '@/providers/auth';
import { useSetting } from '@/providers/setting';
import { RoleDetail } from './detail';
import { RoleList } from './list';

const RolesScreen = ({ pageSize }: { pageSize: number }) => {
	const { workspace } = useAuth();
	const query = useInfiniteQuery({ fetcher: rolesApi.list, pageSize });
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [dirty, setDirty] = useState(false);
	const [pending, setPending] = useState<string | null>(null);

	const selected = query.items.find((role) => role.id === selectedId) ?? query.items[0] ?? null;

	const href = (path: string): string =>
		workspace === null ? '/' : workspaceHref({ slug: workspace.slug, path });

	const choose = (id: string): void => {
		setSelectedId(id);
		setDirty(false);
		setPending(null);
	};

	const select = (id: string): void => {
		if (id === selected?.id) return;
		if (dirty) {
			setPending(id);
			return;
		}
		choose(id);
	};

	const onDirtyChange = useCallback((next: boolean) => setDirty(next), []);

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col gap-4 lg:flex-row">
			<aside className="flex h-[60vh] min-h-0 w-full shrink-0 flex-col gap-3 lg:h-auto lg:w-88">
				<header className="space-y-1">
					<div className="flex items-start justify-between gap-2">
						<h1 className="min-w-0 truncate text-xl font-semibold">Roles</h1>

						<Can access={{ permission: 'role:create' }}>
							<Button
								size="sm"
								icon={<Plus />}
								nativeButton={false}
								render={<Link to={href('settings/roles/new')} />}
							>
								New role
							</Button>
						</Can>
					</div>
					<p className="text-sm text-muted-foreground">
						A role is a named set of permissions. Everyone holds at least one.
					</p>
				</header>

				<RoleList
					query={query}
					selectedKey={selected?.id}
					onSelect={(role) => select(role.id)}
					className="min-h-0 flex-1"
				/>
			</aside>

			<Separator orientation="vertical" className="hidden lg:block" />

			<section className="min-h-0 min-w-0 flex-1 overflow-y-auto">
				<RoleDetail
					role={selected}
					onSaved={(saved) =>
						query.replaceItem({ match: (role) => role.id === saved.id, item: saved })
					}
					onDeleted={() => {
						setSelectedId(null);
						setDirty(false);
						query.reload();
					}}
					onDirtyChange={onDirtyChange}
				/>
			</section>

			<AlertDialog
				open={pending !== null}
				onOpenChange={(open) => {
					if (!open) setPending(null);
				}}
				title="Discard your changes?"
				description="This role has edits that are not saved yet. Opening another role throws them away."
				confirmLabel="Discard"
				destructive
				onConfirm={() => {
					if (pending !== null) choose(pending);
				}}
			/>
		</div>
	);
};

export const RolesPage = () => {
	const { settings, ready } = useSetting();

	if (!ready) {
		return (
			<div className="flex items-center gap-2 text-sm text-muted-foreground">
				<Spinner size={1} label="Loading roles" />
				Loading roles…
			</div>
		);
	}

	return <RolesScreen pageSize={settings.pageSize} />;
};

export { RoleCreatePage } from './form';
