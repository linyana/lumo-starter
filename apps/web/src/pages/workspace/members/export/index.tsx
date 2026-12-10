import type { ListMembersQuery, Member } from '@lumo/shared';
import { Download } from 'lucide-react';
import { membersApi } from '@/api';
import { Button } from '@/components';
import { useHttp, type UseQueryResult } from '@/hooks';
import { download } from '@/lib';

export const ExportMembers = ({ list }: { list: UseQueryResult<Member, ListMembersQuery> }) => {
	const { loading, fetchData } = useHttp({
		endpoint: membersApi.exportCsv,
		successMessage: 'Members exported',
	});

	const run = async (): Promise<void> => {
		const result = await fetchData({
			page: list.page,
			pageSize: list.pageSize,
			...list.filters,
			sort: list.sort?.key,
			order: list.sort?.order,
		});

		if (result?.ok) download({ blob: result.data, filename: 'members.csv' });
	};

	return (
		<Button variant="outline" size="sm" icon={<Download />} loading={loading} onClick={run}>
			Export CSV
		</Button>
	);
};
