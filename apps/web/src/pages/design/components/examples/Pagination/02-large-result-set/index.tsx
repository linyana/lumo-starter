import { useState } from 'react';
import { Pagination } from '@/components';

export const title = 'Large result set';
export const description =
	'Show the visible range and let users jump to a page or change the page size.';

export default function Example() {
	const [page, setPage] = useState(6);
	const [pageSize, setPageSize] = useState(10);

	return (
		<Pagination
			page={page}
			pageSize={pageSize}
			pageSizes={[10, 25, 50]}
			total={243}
			items="draft"
			onPageChange={setPage}
			onPageSizeChange={(nextSize) => {
				setPageSize(nextSize);
				setPage(1);
			}}
			range
			firstLast
			jump
		/>
	);
}
