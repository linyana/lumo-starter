import { Search } from 'lucide-react';
import { useState } from 'react';
import { Button, Input, Tabs } from '@/components';
import { DesignIntro } from '../intro';
import { DesignShell } from '../shell';
import { entries } from './registry';
import { Tile } from './tile';

const categories = ['all', ...new Set(entries.map((item) => item.category))];

export const DesignComponentsPage = () => {
	const [query, setQuery] = useState('');
	const [active, setActive] = useState('all');
	const needle = query.trim().toLowerCase();
	const shown = entries.filter(
		({ name, path, category }) =>
			(active === 'all' || category === active) && `${name} ${path}`.toLowerCase().includes(needle),
	);

	const results =
		shown.length === 0 ? (
			<div className="flex flex-col items-center gap-3 py-16 text-center text-sm">
				<p className="text-muted-foreground">No components match the current filters.</p>
				<Button
					variant="secondary"
					size="sm"
					onClick={() => {
						setQuery('');
						setActive('all');
					}}
				>
					Clear filters
				</Button>
			</div>
		) : (
			<div className="gap-4 @lg:columns-2 @6xl:columns-3">
				{shown.map(({ name, demo }) => (
					<Tile key={name} name={name} demo={demo} />
				))}
			</div>
		);

	return (
		<DesignShell wide>
			<DesignIntro
				title="Components"
				description="Open a component to compare live examples and browse their code, props, and tokens."
			>
				<div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
					<div className="relative w-56 max-w-full">
						<Input
							size="sm"
							classNames={{ input: 'ps-8' }}
							aria-label="Filter components"
							placeholder="Filter components"
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							clearable
						/>
						<Search
							aria-hidden="true"
							className="pointer-events-none absolute inset-y-0 inset-s-2.5 my-auto size-3.5 text-muted-foreground"
						/>
					</div>
					<p role="status" className="text-sm text-muted-foreground tabular-nums">
						{shown.length} {shown.length === 1 ? 'component' : 'components'}
					</p>
				</div>
			</DesignIntro>

			<Tabs
				ariaLabel="Component categories"
				value={active}
				onChange={setActive}
				size="sm"
				classNames={{
					list: 'max-w-full overflow-x-auto',
					indicator: 'motion-reduce:transition-none',
					tab: 'shrink-0 capitalize focus-visible:outline-offset-0',
					panel: 'motion-reduce:transition-none',
				}}
				items={categories.map((category) => ({
					value: category,
					label: category,
					content: category === active ? results : null,
				}))}
			/>
		</DesignShell>
	);
};
