import { PAGE_SIZE_MAX, type ListProvidersQuery, type Provider } from '@lumo/shared';
import { providerApi } from '@/api';
import { useQuery } from '@/hooks';
import { Can, useLayoutHeader } from '@/providers';
import { CreateProvider } from './create';
import { ProviderList } from './list';

export const ProviderPage = () => {
	const list = useQuery<Provider, ListProvidersQuery>({
		fetcher: (query) => providerApi.list({ ...query, pageSize: PAGE_SIZE_MAX }),
	});

	useLayoutHeader({
		actions: (
			<Can access={{ permission: 'provider:create' }}>
				<CreateProvider onCreated={list.reload} />
			</Can>
		),
	});

	return (
		<div className="space-y-3">
			<ProviderList list={list} />
		</div>
	);
};
