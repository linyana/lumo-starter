import { Archive, ChevronDown, Lock, Pin } from 'lucide-react';
import { useState } from 'react';
import { Badge, Button, Menu } from '@/components';

export const title = 'Document actions';
export const description =
	'Show available actions, a disabled action, and a separated destructive action.';

export default function Example() {
	const [pinned, setPinned] = useState(false);
	const [trashed, setTrashed] = useState(false);

	return (
		<div className="flex flex-wrap items-center gap-3">
			<Menu
				trigger={
					<Button variant="outline" icon={<ChevronDown />}>
						Draft actions
					</Button>
				}
				items={[
					{
						label: pinned ? 'Unpin draft' : 'Pin draft',
						icon: <Pin />,
						disabled: trashed,
						onClick: () => setPinned(!pinned),
					},
					{ label: 'Publish draft', icon: <Lock />, disabled: true },
					{
						label: trashed ? 'Restore draft' : 'Move to trash',
						icon: <Archive />,
						separatorBefore: true,
						destructive: !trashed,
						onClick: () => setTrashed(!trashed),
					},
				]}
			/>
			<span role="status">
				<Badge variant="soft" color="neutral">
					{trashed ? 'In trash' : pinned ? 'Pinned draft' : 'Draft'}
				</Badge>
			</span>
		</div>
	);
}
