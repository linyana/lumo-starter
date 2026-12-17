import { Download, MoreHorizontal } from 'lucide-react';
import { Button, Tooltip } from '@/components';

export const title = 'Leading and standalone icons';
export const description =
	'Use a leading icon to reinforce a label. Give an icon-only action an accessible name and a tooltip.';

export default function Example() {
	return (
		<div className="flex flex-wrap items-center gap-2">
			<Button variant="outline" icon={<Download />}>
				Export report
			</Button>
			<Tooltip content="More export options">
				<Button
					variant="ghost"
					size="icon"
					aria-label="More export options"
					icon={<MoreHorizontal />}
				/>
			</Tooltip>
		</div>
	);
}
