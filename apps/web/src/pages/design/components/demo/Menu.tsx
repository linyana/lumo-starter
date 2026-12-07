import { Ellipsis } from 'lucide-react';
import { Button, Menu } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, onOf } from './util';

const Stage = ({ props }: { props: DemoProps }) => {
	const destructive = onOf({ props, key: 'destructive' });

	return (
		<Menu
			trigger={<Button variant="outline" size="icon-sm" aria-label="Actions" icon={<Ellipsis />} />}
			items={[
				{ label: 'Rename', onClick: () => {} },
				{ label: 'Duplicate', onClick: () => {} },
				{ label: 'Disable', disabled: true, onClick: () => {} },
				{ label: 'Delete', destructive, separatorBefore: destructive, onClick: () => {} },
			]}
		/>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		destructive: { label: 'destructive', hint: 'behind a rule, and red before the press' },
	},
	hidden: [],
	props: { destructive: true },
	Stage,
	usage: (props) =>
		lines(
			"const select = (action: string) => console.info('Selected:', action);",
			'',
			'return (',
			'  <Menu',
			'    trigger={<Button variant="outline" size="icon-sm" aria-label="Actions" icon={<Ellipsis />} />}',
			'    items={[',
			"      { label: 'Rename', onClick: () => select('Rename') },",
			"      { label: 'Duplicate', onClick: () => select('Duplicate') },",
			"      { label: 'Disable', disabled: true },",
			'      {',
			"        label: 'Delete',",
			onOf({ props, key: 'destructive' }) && '        destructive: true,',
			onOf({ props, key: 'destructive' }) && '        separatorBefore: true,',
			"        onClick: () => select('Delete'),",
			'      },',
			'    ]}',
			'  />',
			');',
		),
};

export default demo;
