import { useState } from 'react';
import { Card, List, type ListSize, type ListVariant } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf } from './util';

type Task = { id: string; title: string; note: string };

const TASKS: Task[] = Array.from({ length: 240 }, (_, index) => ({
	id: String(index),
	title: `Task ${index + 1}`,
	note: index % 4 === 0 ? 'Waiting on review' : 'Ready to start',
}));

const PAGE_SIZE = 8;

const Specimen = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);
	const [selected, setSelected] = useState('0');
	const [page, setPage] = useState(1);
	const [loaded, setLoaded] = useState(PAGE_SIZE * 2);

	const infinite = on('infinite');
	const plain = props.itemStyle === 'plain';
	const shown = infinite
		? TASKS.slice(0, loaded)
		: TASKS.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

	return (
		<div className="h-72 w-full max-w-sm">
			<List
				items={shown}
				rowKey={(task) => task.id}
				rowHeight={plain ? 96 : 64}
				itemStyle={plain ? 'plain' : 'row'}
				gap={plain ? 8 : 0}
				size={props.size as ListSize}
				variant={props.variant as ListVariant}
				className={plain ? 'h-full p-0.5' : 'h-full'}
				selectedKey={selected}
				onSelect={(task) => setSelected(task.id)}
				itemRender={({ item, selected: active }) =>
					plain ? (
						<Card
							size="sm"
							hoverable
							selected={active}
							title={item.title}
							description={item.note}
							classNames={{ title: 'truncate' }}
						/>
					) : (
						<>
							<span className="font-medium">{item.title}</span>
							<span className="text-xs text-muted-foreground">{item.note}</span>
						</>
					)
				}
				pagination={
					infinite
						? undefined
						: {
								page,
								pageCount: Math.ceil(TASKS.length / PAGE_SIZE),
								pageSize: PAGE_SIZE,
								total: TASKS.length,
								items: 'task',
								onPageChange: setPage,
							}
				}
				infinite={
					infinite
						? {
								hasMore: loaded < TASKS.length,
								loading: false,
								onLoadMore: () => setLoaded((count) => count + PAGE_SIZE),
								end: <span>All {TASKS.length} tasks loaded</span>,
							}
						: undefined
				}
			/>
		</div>
	);
};

const demo: Demo = {
	overview: 'tall',
	controls: {
		itemStyle: choices(['row', 'plain'], 'plain hands the slot to your own card'),
		size: choices(['sm', 'md'], 'sm tightens the row for a dense column'),
		variant: choices(['plain', 'outlined'], 'outlined when the list is its own box'),
		infinite: { label: 'infinite', hint: 'scroll to load the next page instead of a pager' },
	},
	hidden: [],
	props: { itemStyle: 'row', size: 'md', variant: 'outlined', infinite: false },
	Stage: ({ props }) => <Specimen props={props} />,
	usage: (props) =>
		lines(
			'<List',
			'  items={tasks}',
			'  rowKey={(task) => task.id}',
			'  itemRender={({ item }) => <Card title={item.title} />}',
			props.itemStyle !== undefined &&
				props.itemStyle !== 'row' &&
				`  itemStyle=${JSON.stringify(props.itemStyle)}`,
			props.size !== undefined && props.size !== 'md' && `  size=${JSON.stringify(props.size)}`,
			props.variant !== undefined &&
				props.variant !== 'plain' &&
				`  variant=${JSON.stringify(props.variant)}`,
			onOf({ props, key: 'infinite' })
				? '  infinite={{ hasMore, loading, onLoadMore }}'
				: '  pagination={{ page, pageCount, onPageChange }}',
			'/>',
		),
};

export default demo;
