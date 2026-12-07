import { membersApi } from '@/api';
import { Spinner } from '@/components';
import { useQuery } from '@/hooks';
import { Can } from '@/providers/auth';
import { useSetting } from '@/providers/setting';
import { CreateMember } from './create';
import { MemberList } from './list';

const MembersScreen = ({ pageSize }: { pageSize: number }) => {
	const list = useQuery({ fetcher: membersApi.list, pageSize });

	return (
		<div className="space-y-3">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h1 className="text-xl font-semibold">Members</h1>
					<p className="text-sm text-muted-foreground">
						Everyone who can sign in to this workspace, and what they hold here.
					</p>
				</div>

				<Can access={{ permission: 'member:write' }}>
					<CreateMember onCreated={list.reload} />
				</Can>
			</div>
			<MemberList list={list} />
		</div>
	);
};

export const MembersPage = () => {
	const { settings, ready } = useSetting();

	// The list opens on the rows-per-page the account holds: mounting it before that is known would
	// ask the server for the default size and leave the first page at the wrong one.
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
