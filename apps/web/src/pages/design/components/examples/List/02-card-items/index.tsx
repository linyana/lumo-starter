import { useState } from 'react';
import { Card, List } from '@/components';

export const title = 'Cards as list items';
export const description = 'Let each card own its surface and use the list to handle selection.';

export default function Example() {
	const [selectedKey, setSelectedKey] = useState('reviewer');
	const roles = [
		{ id: 'reviewer', title: 'Reviewer', description: 'Read drafts and leave comments.' },
		{
			id: 'publisher',
			title: 'Publisher',
			description: 'Publish approved drafts to the workspace.',
		},
	];

	return (
		<List
			className="w-full max-w-sm"
			classNames={{ viewport: 'p-1' }}
			virtual={false}
			itemStyle="plain"
			gap={8}
			items={roles}
			selectedKey={selectedKey}
			onSelect={(role) => setSelectedKey(role.id)}
			rowLabel={(role) => role.title}
			itemRender={({ item, selected }) => (
				<Card
					size="sm"
					title={item.title}
					description={item.description}
					hoverable
					selected={selected}
				/>
			)}
		/>
	);
}
