import { useState } from 'react';
import { Button, Table } from '@/components';

export const title = 'Sorting and row selection';
export const description =
	'Sort by draft name, then select rows to archive them from the selection bar.';

export default function Example() {
	const [drafts, setDrafts] = useState(['Release notes', 'Export guide', 'Maintenance schedule']);
	const [order, setOrder] = useState('');
	const names = order === '' ? drafts : [...drafts].sort();
	if (order === 'desc') names.reverse();

	return (
		<Table
			variant="outlined"
			className="w-full"
			rows={names.map((name) => ({ id: name, name }))}
			rowLabel={(row) => row.name}
			columns={[{ key: 'name', header: 'Draft', sortKey: 'name', cell: (row) => row.name }]}
			sort={order === '' ? undefined : { key: 'name', order: order === 'asc' ? 'asc' : 'desc' }}
			onSortChange={(next) => setOrder(next?.order ?? '')}
			empty="No drafts left to archive."
			renderSelectionActions={({ rows, clear }) => (
				<Button
					size="sm"
					onClick={() => {
						setDrafts(drafts.filter((name) => !rows.some((row) => row.name === name)));
						clear();
					}}
				>
					Archive selected
				</Button>
			)}
		/>
	);
}
