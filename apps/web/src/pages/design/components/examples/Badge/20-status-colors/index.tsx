import { Badge } from '@/components';

export const title = 'Status colors';
export const description =
	'Pair color with status text so the meaning remains clear without color.';

export default function Example() {
	return (
		<div className="flex flex-wrap gap-2">
			<Badge variant="soft" color="neutral">
				Draft
			</Badge>
			<Badge variant="soft" color="primary">
				In review
			</Badge>
			<Badge variant="soft" color="info">
				Scheduled
			</Badge>
			<Badge variant="soft" color="success">
				Published
			</Badge>
			<Badge variant="soft" color="warning">
				Needs changes
			</Badge>
			<Badge variant="soft" color="destructive">
				Failed
			</Badge>
		</div>
	);
}
