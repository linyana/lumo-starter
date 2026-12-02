import { Ellipsis } from 'lucide-react';
import { Button } from '@/components';
import { Menu } from '@/components/ui/overlay/menu';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf } from './util';

const items = [
	{ label: 'Rename', onClick: () => {} },
	{ label: 'Duplicate', onClick: () => {} },
	{ label: 'Disable', disabled: true, onClick: () => {} },
	{ label: 'Delete', destructive: true, separatorBefore: true, onClick: () => {} },
];

// The real menu on the button a page gives it: nothing is on the page until somebody presses.
const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Menu
			trigger={<Button variant="outline" size="icon-sm" aria-label="Actions" icon={<Ellipsis />} />}
			items={on('destructive') ? items : items.filter((item) => !item.destructive)}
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
			`<Menu`,
			`  trigger={<Button icon={<Ellipsis />} aria-label="Actions" />}`,
			`  items={[`,
			`    { label: 'Rename', onClick: rename },`,
			`    { label: 'Duplicate', onClick: duplicate },`,
			onOf({ props, key: 'destructive' })
				? `    { label: 'Delete', destructive: true, separatorBefore: true, onClick: remove },`
				: `    { label: 'Delete', onClick: remove },`,
			`  ]}`,
			`/>`,
		),
};

export default demo;
