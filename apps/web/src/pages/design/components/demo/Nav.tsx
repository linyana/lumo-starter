import { LayoutGrid, List, Users } from 'lucide-react';
import { useState } from 'react';
import { Nav, type NavItemEntry } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, onOf } from './util';

const Specimen = ({ props }: { props: DemoProps }) => {
	const [selected, setSelected] = useState('members');
	const nested = onOf({ props, key: 'children' });
	const disabled = onOf({ props, key: 'disabled' });
	const activeKey = !nested && selected.startsWith('settings:') ? 'members' : selected;
	const entries: NavItemEntry[] = [
		{ key: 'members', label: 'Members', icon: <Users /> },
		{ key: 'roles', label: 'Roles', icon: <LayoutGrid />, badge: '3' },
	];
	if (nested) {
		entries.push({
			key: 'settings',
			label: 'Settings',
			icon: <List />,
			children: [
				{ key: 'settings:general', label: 'General' },
				{ key: 'settings:billing', label: 'Billing', disabled },
			],
		});
	}

	return (
		<>
			<Nav
				compact={onOf({ props, key: 'compact' })}
				selectedKey={activeKey}
				onSelect={setSelected}
				items={[
					{
						type: 'group',
						label: onOf({ props, key: 'grouped' }) ? 'Workspace' : undefined,
						children: entries,
					},
					{ type: 'separator' },
					{ key: 'audit', label: 'Audit log', icon: <List />, disabled: disabled && !nested },
				]}
			/>
			<p className="px-2 text-xs text-muted-foreground">Selected: {activeKey}</p>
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
		const nested = onOf({ props, key: 'children' });
		const compact = onOf({ props, key: 'compact' });
		const disabled = onOf({ props, key: 'disabled' }) ? ', disabled: true' : '';

		return lines(
			"const [selected, setSelected] = useState('members');",
			'',
			'return (',
			'  <Nav',
			compact && '    compact',
			'    selectedKey={selected}',
			'    onSelect={setSelected}',
			'    items={[',
			'      {',
			"        type: 'group',",
			grouped && "        label: 'Workspace',",
			'        children: [',
			`          { key: 'members', label: 'Members'${compact ? ', icon: <Users />' : ''} },`,
			`          { key: 'roles', label: 'Roles', badge: '3'${compact ? ', icon: <LayoutGrid />' : ''} },`,
			nested && '          {',
			nested && "            key: 'settings',",
			nested && "            label: 'Settings',",
			nested && compact && '            icon: <List />,',
			nested && '            children: [',
			nested && "              { key: 'settings:general', label: 'General' },",
			nested && `              { key: 'settings:billing', label: 'Billing'${disabled} },`,
			nested && '            ],',
			nested && '          },',
			'        ],',
			'      },',
			"      { type: 'separator' },",
			`      { key: 'audit', label: 'Audit log'${compact ? ', icon: <List />' : ''}${nested ? '' : disabled} },`,
			'    ]}',
			'  />',
			');',
		);
	},
};

export default demo;
