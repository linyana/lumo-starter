import { Table } from '@/components';

export const title = 'Table surfaces';
export const description =
	'Compare borderless, outlined, and filled tables with the same columns and rows.';

export default function Example() {
	const rows = [
		{ id: 'daily', name: 'Daily', files: 12 },
		{ id: 'weekly', name: 'Weekly', files: 4 },
	];

	return (
		<div className="grid w-full gap-4 lg:grid-cols-3">
			{['borderless', 'outlined', 'filled'].map((surface) => (
				<div key={surface} className="grid min-w-0 gap-2">
					<p className="text-sm font-medium capitalize">{surface}</p>
					<Table
						variant={
							surface === 'filled' ? 'filled' : surface === 'outlined' ? 'outlined' : 'borderless'
						}
						hoverable={false}
						rows={rows}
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
