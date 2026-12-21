import { membersApi } from '@/api';
import { useAssignableRoles, useQuery } from '@/hooks';
import { Can } from '@/providers/auth';
import { useLayoutHeader } from '@/providers/layout';
import { CreateMember } from './create';
import { ExportMembers } from './export';
import { MemberList } from './list';

export const MembersPage = () => {
	const list = useQuery({ fetcher: membersApi.list });
	const { roles, loading: rolesLoading } = useAssignableRoles();

	useLayoutHeader({
		actions: (
			<>
				<Can access={{ permission: 'member:export' }}>
					<ExportMembers list={list} />
				</Can>
				<Can access={{ permission: 'member:create' }}>
					<CreateMember roles={roles} rolesLoading={rolesLoading} onCreated={list.reload} />
				</Can>
			</>
		),
	});

	return (
		<div className="space-y-3">
			<MemberList list={list} roles={roles} rolesLoading={rolesLoading} />
		</div>
	);
};
