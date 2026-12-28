import { all, and, or } from '@prisma/orm-postgres/orm-client';
import type { ProviderProtocol } from '@lumo/shared';
import type { OrmSource } from '../../../common/db/db.service.js';
import { providerRow } from '../mapper/index.js';

export const providerView = ({
	client,
	workspaceId,
}: {
	client: OrmSource;
	workspaceId: string;
}) => providerRow(client.orm.public.Provider.where({ workspaceId }));

export const providersIn = ({
	client,
	workspaceId,
	search,
	vendor,
	protocol,
}: {
	client: OrmSource;
	workspaceId: string;
	search?: string;
	vendor?: string;
	protocol?: ProviderProtocol;
}) =>
	providerView({ client, workspaceId }).where((provider) =>
		and(
			search === undefined
				? all()
				: or(provider.name.ilike(`%${search}%`), provider.slug.ilike(`%${search}%`)),
			vendor === undefined ? all() : provider.vendor.eq(vendor),
			protocol === undefined ? all() : provider.protocol.eq(protocol),
		),
	);
