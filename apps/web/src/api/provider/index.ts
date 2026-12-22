import type { ListProvidersQuery, Paginated, Provider } from '@lumo/shared';
import { api } from '@/lib';

const list = (query: ListProvidersQuery): Promise<Paginated<Provider>> =>
	api.get<Paginated<Provider>>({ url: '/provider', params: { ...query } });

export const providerApi = { list };
