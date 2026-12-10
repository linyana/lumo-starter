import { membersApi } from '@/api';
import { Spinner } from '@/components';
import { useAssignableRoles, useQuery } from '@/hooks';
import { Can } from '@/providers/auth';
import { useSetting } from '@/providers/setting';
import { CreateMember } from './create';
import { ExportMembers } from './export';
import { MemberList } from './list';

const MembersScreen = ({ pageSize }: { pageSize: number }) => {
	const list = useQuery({ fetcher: membersApi.list, pageSize });
	const { roles, loading: rolesLoading } = useAssignableRoles();

	return (
		<div className="space-y-3">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h1 className="text-xl font-semibold">Members</h1>
					<p className="text-sm text-muted-foreground">
						Everyone who can sign in to this workspace, and what they hold here.
					</p>
				</div>

				<div className="flex items-center gap-2">
					<Can access={{ permission: 'member:export' }}>
						<ExportMembers list={list} />
					</Can>
					<Can access={{ permission: 'member:create' }}>
						<CreateMember roles={roles} rolesLoading={rolesLoading} onCreated={list.reload} />
					</Can>
				</div>
			</div>
			<MemberList list={list} roles={roles} rolesLoading={rolesLoading} />
		</div>
	);
};

export const MembersPage = () => {
	const { settings, ready } = useSetting();

	if (!ready) {
		return (
			<div className="flex items-center gap-2 text-sm text-muted-foreground">
				<Spinner size={1} label="Loading members" />
				Loading members…
			</div>
		);
	}

	return <MembersScreen pageSize={settings.pageSize} />;
};
