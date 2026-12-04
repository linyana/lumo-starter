import { ScrollArea } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf } from './util';

const rows = Array.from({ length: 24 }, (_, index) => `Audit entry ${index + 1}`);

const Specimen = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);
	const orientation = on('both') ? 'both' : on('horizontal') ? 'horizontal' : 'vertical';

	return (
		<ScrollArea
			height={on('tall') ? 260 : 160}
			orientation={orientation}
			className="rounded-lg border border-border-soft bg-card"
			classNames={{ content: 'p-3' }}
		>
			<ul className={orientation === 'horizontal' ? 'flex gap-2' : 'space-y-2'}>
				{rows.map((row) => (
					<li
						key={row}
						className={
							orientation === 'horizontal'
								? 'shrink-0 rounded-md border px-3 py-2 text-sm'
								: 'text-sm'
						}
					>
						{row}
					</li>
				))}
			</ul>
		</ScrollArea>
	);
};

const Stage = ({ props }: { props: DemoProps }) => (
	<div className="w-full max-w-sm">
		<Specimen props={props} />
	</div>
);

const demo: Demo = {
	overview: 'tall',
	controls: {
		horizontal: { label: 'horizontal', hint: 'a rail of cards, scrolled sideways' },
		both: { label: 'both axes', hint: 'a table or a canvas, near both edges' },
		tall: { label: 'tall', hint: 'the viewport is a height, never `flex-1`' },
	},
	hidden: [],
	props: {},
	Stage,
	usage: (props) => {
		const horizontal = onOf({ props, key: 'horizontal' });
		const orientation = onOf({ props, key: 'both' })
			? 'both'
			: horizontal
				? 'horizontal'
				: 'vertical';

		return lines(
			'const entries = Array.from({ length: 24 }, (_, index) => ({',
			'  id: index,',
			'  title: `Audit entry ${index + 1}`,',
			'}));',
			'',
			`<ScrollArea`,
			`  height={${onOf({ props, key: 'tall' }) ? 260 : 160}}`,
			`  orientation=${JSON.stringify(orientation)}`,
			`  className="rounded-lg border"`,
			`>`,
			`  {entries.map((entry) => (`,
			`    <p key={entry.id}>{entry.title}</p>`,
			`  ))}`,
			`</ScrollArea>`,
		);
	},
};

export default demo;
