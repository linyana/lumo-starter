import type { CreateProviderInput, ListProvidersQuery, Paginated, Provider } from '@lumo/shared';
import { api } from '@/lib';

const list = (query: ListProvidersQuery): Promise<Paginated<Provider>> =>
	api.get<Paginated<Provider>>({ url: '/provider', params: { ...query } });

const create = (input: CreateProviderInput): Promise<Provider> =>
	api
		.post<{ provider: Provider }>({ url: '/provider', body: input })
		.then((payload) => payload.provider);

export const providerApi = { list, create };
