import { useState } from 'react';
import { Pagination } from '@/components';

export const title = 'Compact pager';
export const description =
	'Move through a short list with page numbers and previous and next buttons.';

export default function Example() {
	const [page, setPage] = useState(1);
	const drafts = ['Release notes', 'Maintenance schedule', 'Export guide'];

	return (
		<div className="grid w-full max-w-sm gap-3">
			<p aria-live="polite" className="text-sm font-medium">
				{drafts[page - 1]}
			</p>
			<Pagination page={page} pageCount={drafts.length} onPageChange={setPage} />
		</div>
	);
}
