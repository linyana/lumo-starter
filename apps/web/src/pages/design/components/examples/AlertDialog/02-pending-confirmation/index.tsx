import { useEffect, useState } from 'react';
import { AlertDialog, Button } from '@/components';

export const title = 'Pending confirmation';
export const description = 'Keep the alert open while a simulated request is pending.';

export default function Example() {
	const [open, setOpen] = useState(false);
	const [pending, setPending] = useState(false);
	const [published, setPublished] = useState(false);

	useEffect(() => {
		if (!pending) return;

		const timer = window.setTimeout(() => {
			setPending(false);
			setPublished(true);
			setOpen(false);
		}, 1000);

		return () => window.clearTimeout(timer);
	}, [pending]);

	return (
		<div className="grid justify-items-start gap-2">
			<AlertDialog
				open={open}
				onOpenChange={(next, details) => {
					if (pending) {
						details.cancel();
						return;
					}
					if (next) setPublished(false);
					setOpen(next);
				}}
				trigger={<Button variant="outline">Publish schedule</Button>}
				title="Publish the maintenance schedule?"
				description="Everyone in the workspace will see these maintenance dates."
				cancelLabel="Not yet"
				confirmLabel="Publish schedule"
				confirmCloses={false}
				pending={pending}
				onConfirm={() => setPending(true)}
			/>
			<p role="status" className="text-sm text-muted-foreground">
				{published ? 'Schedule published.' : 'Schedule is private.'}
			</p>
		</div>
	);
}
