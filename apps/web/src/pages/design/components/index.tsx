import { Search } from 'lucide-react';
import { useState } from 'react';
import { Button, Input, Tabs } from '@/components';
import { ToastProvider } from '@/components/ui/feedback/toast';
import { cn } from '@/lib/utils';
import { components } from './manifest';
import { entryOf } from './registry';
import { DesignShell } from '../shell';
import { Tile } from './tile';

const categories = [...new Set(components.map((item) => item.category))];

// A group arrives the way one arrives anywhere else in the library: a small rise, then it settles.
const arrive = cn(
	'transition-[opacity,translate] duration-300 ease-out',
	'starting:translate-y-2 starting:opacity-0',
);

export const DesignComponentsPage = () => {
	const [query, setQuery] = useState('');
	const [active, setActive] = useState('all');
	const [switched, setSwitched] = useState(false);
	const needle = query.trim().toLowerCase();
	const shown = components
		.filter((item) => active === 'all' || item.category === active)
		.filter((item) => `${item.name} ${item.path}`.toLowerCase().includes(needle))
		.map((item) => ({ item, demo: entryOf(item.name)?.demo }))
		.filter(
			(row): row is { item: (typeof components)[number]; demo: NonNullable<typeof row.demo> } =>
				row.demo !== undefined,
		);

	const select = (next: string) => {
		setSwitched(true);
		setActive(next);
	};

	return (
		<DesignShell
			title="Components"
			description="Every tile is the component running: press it, type in it, open it. The pill names the page it belongs to."
			actions={
				<div className="relative">
					<Search className="pointer-events-none absolute top-1/2 inset-s-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
					<Input
						size="sm"
						className="w-56 ps-8"
						placeholder="Filter components"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						clearable
					/>
				</div>
			}
		>
			{/* The Toast demo reads its queue from context and shows it in the fixed strip. */}
			<ToastProvider toaster={{ position: 'bottom-center' }}>
				<Tabs
					value={active}
					onChange={select}
					size="sm"
					items={[
						{ value: 'all', label: 'All', content: null },
						...categories.map((category) => ({
							value: category,
							label: category,
							content: null,
						})),
					]}
					className="mb-4"
				/>

				{shown.length === 0 ? (
					<div className="flex flex-col items-center gap-3 py-16 text-sm text-muted-foreground">
						<p>No component matches “{query.trim() || active}”.</p>
						<Button
							variant="secondary"
							size="sm"
							onClick={() => {
								setQuery('');
								select('all');
							}}
						>
							Clear filters
						</Button>
					</div>
				) : (
					<div
						key={switched ? active : undefined}
						className={cn('columns-1 md:columns-2 xl:columns-3', switched && arrive)}
					>
						{shown.map(({ item, demo }) => (
							<Tile key={item.name} name={item.name} demo={demo} />
						))}
					</div>
				)}
			</ToastProvider>
		</DesignShell>
	);
};
