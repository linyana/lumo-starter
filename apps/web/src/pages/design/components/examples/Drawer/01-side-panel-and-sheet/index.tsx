import { useState } from 'react';
import { Button, Drawer, Switch } from '@/components';

export const title = 'Side panel and bottom sheet';
export const description =
	'Inspect an incident in a side drawer or manage its updates in a bottom sheet.';

export default function Example() {
	const [updates, setUpdates] = useState(false);

	return (
		<div className="flex flex-wrap items-center gap-2">
			<Drawer
				trigger={<Button variant="outline">Incident details</Button>}
				title="Delayed exports"
				description="Scheduled exports are taking longer than usual."
				side="right"
			>
				<dl className="grid gap-3 text-sm">
					<div>
						<dt className="font-medium">Impact</dt>
						<dd className="text-muted-foreground">Daily exports may arrive up to an hour late.</dd>
					</div>
					<div>
						<dt className="font-medium">Next update</dt>
						<dd className="text-muted-foreground">15:00 UTC</dd>
					</div>
				</dl>
			</Drawer>
			<Drawer
				trigger={<Button variant="outline">Incident updates</Button>}
				title="Incident updates"
				description="Choose whether to follow this incident."
				side="down"
			>
				<Switch label="Notify me about delayed exports" value={updates} onChange={setUpdates} />
			</Drawer>
		</div>
	);
}
