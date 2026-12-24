import type { UseQueryResult } from '@/hooks';
import type { ListProvidersQuery, Provider } from '@lumo/shared';

export type ProviderListResult = UseQueryResult<Provider, ListProvidersQuery>;
