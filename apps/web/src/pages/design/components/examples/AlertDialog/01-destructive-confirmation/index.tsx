import { useState } from 'react';
import { AlertDialog, Button } from '@/components';

export const title = 'Destructive confirmation';
export const description = 'Name what will be lost and offer a clear way to keep it.';

export default function Example() {
	const [deleted, setDeleted] = useState(false);

	return (
		<div className="grid justify-items-start gap-2">
			<AlertDialog
				trigger={
					<Button variant="outline" color="destructive" disabled={deleted}>
						Delete draft
					</Button>
				}
				title="Delete the release notes draft?"
				description="The draft and its review comments will be permanently deleted."
				cancelLabel="Keep draft"
				confirmLabel="Delete draft"
				destructive
				onConfirm={() => setDeleted(true)}
			/>
			<p role="status" className="text-sm text-muted-foreground">
				{deleted ? 'Draft deleted.' : 'Release notes draft'}
			</p>
		</div>
	);
}
