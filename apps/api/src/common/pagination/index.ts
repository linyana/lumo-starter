import { clampPage, pageCountOf, type Paginated, type Pagination } from '@lumo/shared';
import type { Db, DbService } from '../db/db.service.js';

type Window = { limit: number; offset: number };

const windowOf = ({ page, pageSize }: Pagination): Window => ({
	limit: pageSize,
	offset: (page - 1) * pageSize,
});

export const paginate = async <Row>({
	db,
	query,
	find,
	count,
}: {
	db: DbService;
	query: Pagination;
	find: (args: { client: Db; window: Window }) => PromiseLike<Row[]>;
	count: (args: { client: Db }) => PromiseLike<number>;
}): Promise<Paginated<Row>> => {
	const [total, rows] = await Promise.all([
		count({ client: db.client }),
		find({ client: db.client, window: windowOf(query) }),
	]);

	const pageCount = pageCountOf({ total, pageSize: query.pageSize });
	const page = clampPage({ page: query.page, pageCount });

	const items =
		page === query.page
			? rows
			: await find({ client: db.client, window: windowOf({ ...query, page }) });

	return { items, page, pageSize: query.pageSize, pageCount, total };
};
