import { useState } from 'react';
import { Badge, List } from '@/components';

export const title = 'Selectable rows';
export const description = 'Select a draft by name and show its review status on the same row.';

export default function Example() {
	const [selected, setSelected] = useState('release');
	const drafts = [
		{ id: 'release', title: 'Release notes', status: 'In review' },
		{ id: 'maintenance', title: 'Maintenance schedule', status: 'Draft' },
		{ id: 'exports', title: 'Export guide', status: 'Draft' },
	];

	return (
		<List
			className="w-full max-w-sm"
			variant="outlined"
			virtual={false}
			items={drafts}
			selectedKey={selected}
			onSelect={(draft) => setSelected(draft.id)}
			itemRender={({ item }) => (
				<span className="flex flex-wrap items-center justify-between gap-2">
					<span>{item.title}</span>
					<Badge variant="soft" color={item.status === 'In review' ? 'info' : 'neutral'}>
						{item.status}
					</Badge>
				</span>
			)}
		/>
	);
}
