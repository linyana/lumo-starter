import { ScrollArea } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, onOf } from './util';

const rows = [...Array(24).keys()].map((index) => `Audit entry ${index + 1}`);
const orientationOf = (props: DemoProps) =>
	onOf({ props, key: 'both' })
		? 'both'
		: onOf({ props, key: 'horizontal' })
			? 'horizontal'
			: 'vertical';
const heightOf = (props: DemoProps) => (onOf({ props, key: 'tall' }) ? 260 : 160);

const Specimen = ({ props }: { props: DemoProps }) => {
	const orientation = orientationOf(props);

	return (
		<ScrollArea
			height={heightOf(props)}
			orientation={orientation}
			className="rounded-lg border border-border-soft bg-card"
			classNames={{ content: 'p-3' }}
		>
			<ul
				className={
					orientation === 'horizontal'
						? 'flex w-max gap-2'
						: orientation === 'both'
							? 'min-w-[36rem] space-y-2'
							: 'space-y-2'
				}
			>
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
		const orientation = orientationOf(props);
		const contentWidth =
			orientation === 'horizontal'
				? ' className="flex w-max"'
				: orientation === 'both'
					? ' className="min-w-[36rem]"'
					: '';
		const rowClass = orientation === 'horizontal' ? ' className="whitespace-nowrap px-2"' : '';
		const orientationProp = orientation === 'vertical' ? '' : ` orientation="${orientation}"`;
		const width = orientation !== 'vertical' ? ' className="w-full max-w-sm"' : '';

		return lines(
			'const rows = [...Array(24).keys()].map((index) => `Audit entry ${index + 1}`);',
			'',
			'return (',
			`  <ScrollArea height={${heightOf(props)}}${orientationProp}${width}>`,
			`    <ul${contentWidth}>`,
			'      {rows.map((row) => (',
			`        <li key={row}${rowClass}>{row}</li>`,
			'      ))}',
			'    </ul>',
			'  </ScrollArea>',
			');',
		);
	},
};

export default demo;
