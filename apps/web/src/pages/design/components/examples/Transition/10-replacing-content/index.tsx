import { useState } from 'react';
import { Button, Card, Transition } from '@/components';

export const title = 'Changing content in place';
export const description =
	'Switch between a short status and an expanded checklist. The panel follows the measured height of the new content.';

export default function Example() {
	const [details, setDetails] = useState(false);

	return (
		<Card
			className="w-full max-w-sm"
			title="Scheduled backup"
			action={
				<Button variant="ghost" aria-expanded={details} onClick={() => setDetails(!details)}>
					{details ? 'Hide details' : 'Show details'}
				</Button>
			}
		>
			<Transition>
				{details ? (
					<ul className="space-y-2 text-sm">
						<li>Workspace files included</li>
						<li>Member settings included</li>
						<li>Previous archives retained for 30 days</li>
					</ul>
				) : (
					<p className="text-sm">Next backup: tomorrow at 02:00 UTC.</p>
				)}
			</Transition>
		</Card>
	);
}
