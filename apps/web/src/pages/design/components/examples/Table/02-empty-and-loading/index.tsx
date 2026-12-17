import { Table } from '@/components';

export const title = 'Empty and loading states';
export const description =
	'Compare an empty table, skeleton rows, and existing rows during a refresh.';

export default function Example() {
	const rows = [
		{ id: 'daily', name: 'Daily', files: 12 },
		{ id: 'weekly', name: 'Weekly', files: 4 },
	];

	return (
		<div className="grid w-full gap-4">
			{['Empty', 'First load', 'Refreshing'].map((state) => (
				<div key={state} className="grid min-w-0 gap-2">
					<p className="text-sm font-medium">{state}</p>
					<Table
						variant="outlined"
						rows={state === 'Refreshing' ? rows : []}
						wait={state === 'First load' ? 'opening' : state === 'Refreshing' ? 'refreshing' : null}
						skeletonRows={2}
						empty="Exports will appear here after the first scheduled run."
						columns={[
							{ key: 'name', header: 'Export', cell: (row) => row.name },
							{ key: 'files', header: 'Files', align: 'end', cell: (row) => row.files },
						]}
					/>
				</div>
			))}
		</div>
	);
}
