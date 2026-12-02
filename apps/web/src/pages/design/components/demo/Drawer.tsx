import { Button, Input } from '@/components';
import { Drawer } from '@/components/ui/overlay/drawer';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf, textOf } from './util';

// The real drawer, opened from the button a page gives it: it slides in from the side the page
// names, over the backdrop, and the footer's actions sit at its foot.
const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Drawer
			title={textOf({ props, own: 'Filters' })}
			description={on('description') ? 'They apply to everything you see here.' : undefined}
			side={(props.side as 'right') ?? 'right'}
			footer={
				on('footer') ? (
					<>
						<Button variant="ghost">Reset</Button>
						<Button>Apply</Button>
					</>
				) : undefined
			}
			trigger={<Button variant="outline">Filters</Button>}
		>
			{on('body') && (
				<div className="space-y-2">
					<Input placeholder="Search members" clearable />
					<Input placeholder="Domain" />
				</div>
			)}
		</Drawer>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		side: choices(['right', 'left', 'bottom', 'top'], 'the edge the panel slides in from'),
		description: { hint: 'one line under the title, wired to the panel' },
		body: { hint: 'the form the drawer is for' },
		footer: { hint: 'the Reset and Apply pair, at the foot' },
	},
	hidden: [],
	props: { side: 'right', description: true, body: true, footer: true },
	text: { title: 'Title', placeholder: 'Filters' },
	Stage,
	usage: (props) => {
		const description = onOf({ props, key: 'description' });
		const body = onOf({ props, key: 'body' });
		const footer = onOf({ props, key: 'footer' });

		return lines(
			`<Drawer`,
			`  title=${JSON.stringify(textOf({ props, own: 'Filters' }))}`,
			description && `  description="They apply to everything you see here."`,
			`  side=${JSON.stringify(props.side)}`,
			footer && `  footer={<>`,
			footer && `    <Button variant="ghost">Reset</Button>`,
			footer && `    <Button>Apply</Button>`,
			footer && `  </>}`,
			`  trigger={<Button variant="outline">Filters</Button>}`,
			`>`,
			body && `  <Input placeholder="Search members" clearable />`,
			body && `  <Input placeholder="Domain" />`,
			`</Drawer>`,
		);
	},
};

export default demo;
