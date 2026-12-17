import { Button, useToast } from '@/components';

export const title = 'Undo and progress updates';
export const description =
	'Give a reversible action a clear Undo button. For longer work, update one notification instead of adding another.';

export default function Example() {
	const toast = useToast();

	return (
		<div className="flex flex-wrap justify-center gap-2">
			<Button
				variant="outline"
				onClick={() => {
					const id = toast.add({
						title: 'Report archived',
						description: 'Quarterly totals moved out of the active list.',
						actionProps: {
							children: 'Undo',
							onClick: () => {
								toast.close(id);
								toast.add({ title: 'Report restored', type: 'success' });
							},
						},
					});
				}}
			>
				Archive report
			</Button>
			<Button
				variant="outline"
				onClick={() => {
					const id = toast.add({ title: 'Exporting…', type: 'loading', timeout: 0 });
					window.setTimeout(() => {
						toast.update(id, { title: 'Export ready', type: 'success', timeout: 4000 });
					}, 1000);
				}}
			>
				Export report
			</Button>
		</div>
	);
}
