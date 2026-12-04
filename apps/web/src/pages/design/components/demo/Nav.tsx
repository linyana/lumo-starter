import { LayoutGrid, List, Users } from 'lucide-react';
import { useState } from 'react';
import { Nav } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf } from './util';

const Specimen = ({ props }: { props: DemoProps }) => {
	const [selected, setSelected] = useState('members');
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<>
			<Nav
				compact={on('compact')}
				selectedKey={selected}
				onSelect={setSelected}
				items={[
					{
						type: 'group',
						label: on('grouped') ? 'Workspace' : undefined,
						children: [
							{ key: 'members', label: 'Members', icon: <Users /> },
							{ key: 'roles', label: 'Roles', icon: <LayoutGrid />, badge: '3' },
							on('children') && {
								key: 'settings',
								label: 'Settings',
								icon: <List />,
								children: [
									{ key: 'settings:general', label: 'General' },
									{ key: 'settings:billing', label: 'Billing', disabled: on('disabled') },
								],
							},
						].filter(Boolean) as never,
					},
					{ type: 'separator' },
					{ key: 'audit', label: 'Audit log', icon: <List /> },
				]}
			/>
			<p className="px-2 text-xs text-muted-foreground">Selected: {selected}</p>
		</>
	);
};

const Stage = ({ props }: { props: DemoProps }) => (
	<div className="w-full max-w-52 space-y-2 rounded-lg border border-border-soft bg-card p-2">
		<Specimen props={props} />
	</div>
);

const demo: Demo = {
	overview: 'tall',
	controls: {
		grouped: { label: 'labelled group', hint: 'a heading over a run of items' },
		children: { label: 'nested items', hint: 'an item that opens into a sub-list' },
		compact: { label: 'compact', hint: 'icons only: the rail collapses, the labels go to titles' },
		disabled: { label: 'one disabled', hint: 'an item the reader cannot reach yet' },
	},
	hidden: [],
	props: { grouped: true, children: true },
	Stage,
	usage: (props) => {
		const grouped = onOf({ props, key: 'grouped' });
		const children = onOf({ props, key: 'children' });

		return lines(
			`const [selected, setSelected] = useState('members');`,
			'',
			`<Nav`,
			onOf({ props, key: 'compact' }) && `  compact`,
			`  selectedKey={selected}`,
			`  onSelect={setSelected}`,
			`  items={[`,
			`    { type: 'group',`,
			grouped && `      label: 'Workspace',`,
			`      children: [`,
			`        { key: 'members', label: 'Members', icon: <Users /> },`,
			`        { key: 'roles', label: 'Roles', icon: <LayoutGrid />, badge: '3' },`,
			children && `        { key: 'settings', label: 'Settings', icon: <List />, children: [`,
			children && `          { key: 'settings:general', label: 'General' },`,
			children &&
				`          { key: 'settings:billing', label: 'Billing'${onOf({ props, key: 'disabled' }) ? ', disabled: true' : ''} },`,
			children && `        ]},`,
			`      ]},`,
			`    { type: 'separator' },`,
			`    { key: 'audit', label: 'Audit log', icon: <ScrollText /> },`,
			`  ]}`,
			`/>`,
		);
	},
};

export default demo;
