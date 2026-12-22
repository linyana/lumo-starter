import { providerApi } from '@/api';
import { List } from '@/components';
import { useQuery } from '@/hooks';

export const ProviderPage = () => {
	const list = useQuery({ fetcher: providerApi.list });

	return (
		<div className="space-y-3">
			<List
				list={list}
				rowKey={(provider) => provider.id}
				empty={<p>No providers yet.</p>}
				pagination={{ items: 'provider' }}
				itemRender={({ item }) => (
					<div className="flex items-center gap-3">
						<span className="font-medium">{item.name}</span>
						<span className="ms-auto font-mono text-xs text-muted-foreground">{item.id}</span>
					</div>
				)}
			/>
		</div>
	);
};
