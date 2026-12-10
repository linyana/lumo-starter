import { PAGE_SIZE_MAX } from '@lumo/shared';
import { membersApi, rolesApi } from '@/api';
import { useEffect } from 'react';
import { useHttp } from '../use-http';

export const useRoles = () => {
	const { data, initial, loading, fetchData } = useHttp({
		endpoint: () => rolesApi.list({ page: 1, pageSize: PAGE_SIZE_MAX }),
	});

	useEffect(() => {
		void fetchData();
	}, [fetchData]);

	return { roles: data?.items ?? [], loading: loading || initial };
};

export const useAssignableRoles = () => {
	const { data, initial, loading, fetchData } = useHttp({ endpoint: membersApi.assignableRoles });

	useEffect(() => {
		void fetchData();
	}, [fetchData]);

	return { roles: data ?? [], loading: loading || initial };
};
