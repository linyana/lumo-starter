import { useState } from 'react';
import { Badge, Clear } from '@/components';

export const title = 'Remove individual filters';
export const description =
	'Give each clear action a specific accessible name and leave locked filters in place.';

export default function Example() {
	const [reviewOnly, setReviewOnly] = useState(true);

	return (
		<div className="flex flex-wrap items-center gap-2">
			<Badge variant="outline" color="neutral">
				Workspace: North Studio (locked)
				<Clear label="Remove North Studio workspace filter" disabled />
			</Badge>
			{reviewOnly && (
				<Badge variant="outline" color="neutral">
					Status: In review
					<Clear label="Remove In review status filter" onClick={() => setReviewOnly(false)} />
				</Badge>
			)}
		</div>
	);
}
