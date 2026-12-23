import { providerApi } from '@/api';
import { useQuery } from '@/hooks';
import { ProviderList } from './list';
import { Can, useLayoutHeader } from '@/providers';
import { CreateProvider } from './create';

export const ProviderPage = () => {
	const list = useQuery({ fetcher: providerApi.list });

	useLayoutHeader({
		actions: (
			<>
				<Can access={{ permission: 'provider:create' }}>
					<CreateProvider list={list} />
				</Can>
			</>
		),
	});

	return <ProviderList list={list} />;
};
