import { X } from 'lucide-react';
import { useState } from 'react';
import { Badge, Button } from '@/components';

export const title = 'Compact inline actions';
export const description =
	'The 2xs icon-only size is a 20px circle with a 32px hit area, sized for fields and removable chips.';

export default function Example() {
	const [reviewOnly, setReviewOnly] = useState(true);

	return (
		<div className="flex flex-wrap items-center gap-2">
			<Badge variant="outline" color="neutral">
				Workspace: North Studio (locked)
				<Button
					variant="ghost"
					color="muted"
					size="2xs"
					pressable={false}
					icon={<X />}
					aria-label="Remove workspace filter"
					disabled
				/>
			</Badge>
			{reviewOnly && (
				<Badge variant="outline" color="neutral">
					Status: In review
					<Button
						variant="ghost"
						color="muted"
						size="2xs"
						pressable={false}
						icon={<X />}
						aria-label="Remove In review status filter"
						onClick={() => setReviewOnly(false)}
					/>
				</Badge>
			)}
		</div>
	);
}
