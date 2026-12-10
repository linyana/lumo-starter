import { clampPage, pageCountOf, type Paginated, type Pagination } from '@lumo/shared';
import type { Db, PrismaService } from '../db/prisma.service.js';

type Window = { limit: number; offset: number };

const windowOf = ({ page, pageSize }: Pagination): Window => ({
	limit: pageSize,
	offset: (page - 1) * pageSize,
});

export const paginate = async <Row>({
	prisma,
	query,
	find,
	count,
}: {
	prisma: PrismaService;
	query: Pagination;
	find: (args: { client: Db; window: Window }) => PromiseLike<Row[]>;
	count: (args: { client: Db }) => PromiseLike<number>;
}): Promise<Paginated<Row>> => {
	const [total, rows] = await prisma.transaction(async (client) => {
		const total = await count({ client });
		const rows = await find({ client, window: windowOf(query) });
		return [total, rows] as const;
	});

	const pageCount = pageCountOf({ total, pageSize: query.pageSize });
	const page = clampPage({ page: query.page, pageCount });

	const items =
		page === query.page
			? rows
			: await find({ client: prisma.client, window: windowOf({ ...query, page }) });

	return { items, page, pageSize: query.pageSize, pageCount, total };
};
