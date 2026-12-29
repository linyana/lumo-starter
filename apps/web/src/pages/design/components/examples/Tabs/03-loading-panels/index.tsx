import { useEffect, useState } from 'react';
import { Skeleton, Tabs } from '@/components';

export const title = 'A request behind every tab';
export const description =
	'Each panel opens at the placeholder height, then eases to the answer once the request lands. Switching never waits for it.';

const routes = [
	{ value: 'recent', label: 'Recent', rows: 2 },
	{ value: 'shared', label: 'Shared', rows: 6 },
	{ value: 'archived', label: 'Archived', rows: 11 },
];

const WAIT = 900;

type Entry = { name: string; size: string };

const fetchEntries = ({ rows }: { rows: number }): Promise<Entry[]> =>
	new Promise((resolve) => {
		setTimeout(
			() =>
				resolve(
					Array.from({ length: rows }, (_, index) => ({
						name: `note-${String(index + 1).padStart(2, '0')}.md`,
						size: `${(index + 1) * 2} kb`,
					})),
				),
			WAIT,
		);
	});

const Answer = ({ active, rows }: { active: boolean; rows: number }) => {
	const [entries, setEntries] = useState<Entry[] | null>(null);

	useEffect(() => {
		setEntries(null);
		if (!active) return;

		let live = true;
		fetchEntries({ rows }).then((next) => {
			if (live) setEntries(next);
		});
		return () => {
			live = false;
		};
	}, [active, rows]);

	if (entries === null) {
		return (
			<div className="space-y-2">
				<Skeleton className="h-4 w-2/3" />
				<Skeleton className="h-4 w-1/2" />
			</div>
		);
	}

	return (
		<ul className="divide-y">
			{entries.map((entry) => (
				<li
					key={entry.name}
					className="flex items-baseline justify-between gap-3 py-1.5 first:pt-0 last:pb-0"
				>
					<span className="font-mono text-sm">{entry.name}</span>
					<span className="text-xs text-muted-foreground">{entry.size}</span>
				</li>
			))}
		</ul>
	);
};

export default function Example() {
	const [value, setValue] = useState(routes[0]!.value);

	return (
		<div className="w-full max-w-sm space-y-3">
			<Tabs
				ariaLabel="Notes"
				slide={false}
				value={value}
				onChange={setValue}
				items={routes.map((route) => ({
					value: route.value,
					label: route.label,
					content: <Answer active={value === route.value} rows={route.rows} />,
				}))}
			/>
			<p className="text-sm text-muted-foreground">
				Opening a tab asks again, and the answer is what sizes the panel: the placeholder first, the
				list second.
			</p>
		</div>
	);
}
