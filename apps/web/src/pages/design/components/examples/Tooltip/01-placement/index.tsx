import { Button, Tooltip } from '@/components';

export const title = 'Tooltip placement';
export const description = 'Hover or focus each trigger to compare the four sides.';

export default function Example() {
	return (
		<div className="flex flex-wrap gap-2">
			<Tooltip content="Above the trigger" side="top" arrow>
				<Button variant="outline">Top</Button>
			</Tooltip>
			<Tooltip content="Below the trigger" side="bottom" arrow>
				<Button variant="outline">Bottom</Button>
			</Tooltip>
			<Tooltip content="Left of the trigger" side="left" arrow>
				<Button variant="outline">Left</Button>
			</Tooltip>
			<Tooltip content="Right of the trigger" side="right" arrow>
				<Button variant="outline">Right</Button>
			</Tooltip>
		</div>
	);
}
