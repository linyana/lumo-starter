import { FileText, Folder, Settings } from 'lucide-react';
import { useState } from 'react';
import { Nav } from '@/components';

export const title = 'Expanded and compact navigation';
export const description =
	'Compare a sidebar and a compact rail. Both share a selection without leaving the preview.';

export default function Example() {
	const [selected, setSelected] = useState('projects');
	const items = [
		{ key: 'projects', label: 'Projects', icon: <Folder /> },
		{
			key: 'settings',
			label: 'Settings',
			icon: <Settings />,
			children: [
				{ key: 'preferences', label: 'Preferences' },
				{ key: 'permissions', label: 'Permissions', disabled: true },
			],
		},
		{ key: 'reports', label: 'Reports', icon: <FileText />, disabled: true },
	];

	return (
		<div className="flex flex-wrap gap-6">
			<nav aria-label="Expanded project navigation" className="w-44 space-y-2">
				<h3 className="text-sm font-medium">Expanded</h3>
				<Nav items={items} selectedKey={selected} onSelect={setSelected} />
			</nav>
			<nav aria-label="Compact project navigation" className="space-y-2">
				<h3 className="text-sm font-medium">Compact</h3>
				<Nav items={items} selectedKey={selected} onSelect={setSelected} compact className="w-12" />
			</nav>
		</div>
	);
}
