import type { AuditEvent, ListAuditQuery, Paginated } from '@lumo/shared';
import { api } from '@/lib';

const list = (query: ListAuditQuery): Promise<Paginated<AuditEvent>> =>
	api.get<Paginated<AuditEvent>>({ url: '/audit', params: { ...query } });

export const auditApi = { list };
