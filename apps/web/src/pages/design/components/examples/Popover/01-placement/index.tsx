import { Button, Popover } from '@/components';

export const title = 'Popover placement';
export const description =
	'Compare a centered panel above its trigger with a start-aligned panel below it.';

export default function Example() {
	return (
		<div className="flex flex-wrap gap-2">
			<Popover side="top" align="center" trigger={<Button variant="outline">Above</Button>}>
				<p className="text-sm">Drafts are visible only to you.</p>
			</Popover>
			<Popover side="bottom" align="start" trigger={<Button variant="outline">Below</Button>}>
				<p className="text-sm">Published notes are visible to the workspace.</p>
			</Popover>
		</div>
	);
}
