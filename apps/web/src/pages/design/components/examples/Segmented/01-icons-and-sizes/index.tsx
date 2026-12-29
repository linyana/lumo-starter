import { LayoutGrid, List, Map } from 'lucide-react';
import { Segmented } from '@/components';

export const title = 'Icons and sizes';
export const description = 'A segment can carry an icon, and the track comes in three heights.';

const views = [
	{ value: 'list', icon: <List />, label: 'List' },
	{ value: 'grid', icon: <LayoutGrid />, label: 'Grid' },
	{ value: 'map', icon: <Map />, label: 'Map', disabled: true },
];

export default function Example() {
	return (
		<div className="flex flex-col items-start gap-4">
			<Segmented aria-label="View" items={views} defaultValue="list" />
			<Segmented aria-label="View" items={views} defaultValue="grid" size="sm" />
		</div>
	);
}
