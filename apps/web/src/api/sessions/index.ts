import type { ListSessionsQuery, LoginSession, Paginated } from '@lumo/shared';
import { api } from '@/lib';

const list = (query: ListSessionsQuery): Promise<Paginated<LoginSession>> =>
	api.get<Paginated<LoginSession>>({ url: '/sessions', params: { ...query } });

const revoke = (id: string): Promise<void> =>
	api.send({ method: 'post', url: `/sessions/${id}/revoke` });

export const sessionsApi = { list, revoke };
