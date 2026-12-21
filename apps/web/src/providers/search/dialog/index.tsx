import { ArrowDown, ArrowUp, CornerDownLeft, Search } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router';
import { Badge, Button, Dialog, Input, Spinner } from '@/components';
import { row } from '@/lib';
import { cn } from '@/lib/utils';
import { useAuth, useWorkspaceHref } from '@/providers/auth';
import {
	mergeHits,
	navigationHits,
	recordHits,
	searchModuleOf,
	type SearchModuleHits,
	type SearchModuleKey,
	type SearchResult,
} from '../sources';

const DEBOUNCE_MS = 180;

const escapeOf = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const Highlight = ({ text, query }: { text: string; query: string }) => {
	const needle = query.trim();
	if (needle === '') return <>{text}</>;

	const parts = text.split(new RegExp(`(${escapeOf(needle)})`, 'ig'));
	const lower = needle.toLowerCase();

	return (
		<>
			{parts.map((part, index) =>
				part.toLowerCase() === lower ? (
					<mark key={index} className="bg-transparent font-semibold text-foreground">
						{part}
					</mark>
				) : (
					<span key={index}>{part}</span>
				),
			)}
		</>
	);
};

const Hints = () => (
	<>
		<span className="inline-flex items-center gap-1">
			<ArrowUp aria-hidden="true" className="size-3" />
			<ArrowDown aria-hidden="true" className="size-3" />
			Navigate
		</span>
		<span className="inline-flex items-center gap-1">
			<CornerDownLeft aria-hidden="true" className="size-3" />
			Open
		</span>
		<span className="ms-auto">Esc to close</span>
	</>
);

export const SearchDialog = ({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) => {
	const [query, setQuery] = useState('');
	const [activeModule, setActiveModule] = useState<SearchModuleKey | null>(null);
	const [records, setRecords] = useState<SearchModuleHits[]>([]);
	const [loading, setLoading] = useState(false);
	const [highlighted, setHighlighted] = useState(0);
	const list = useRef<HTMLDivElement>(null);
	const request = useRef(0);
	const navigate = useNavigate();
	const href = useWorkspaceHref();
	const { can } = useAuth();
	const listId = `${useId()}-results`;

	const nav = navigationHits({ query, can, href });
	const hits = mergeHits({ groups: [...nav, ...records] });
	const shownHits =
		activeModule === null ? hits : hits.filter((hit) => hit.module === activeModule);
	const results = shownHits.flatMap((hit) => hit.items);
	const activeIndex = results.length === 0 ? -1 : Math.min(highlighted, results.length - 1);
	const current = activeIndex === -1 ? undefined : results[activeIndex];
	const trimmed = query.trim();

	useEffect(() => {
		if (!open) return;

		const term = query.trim();
		const id = ++request.current;

		if (term === '') {
			setRecords([]);
			setLoading(false);
			return;
		}

		setLoading(true);
		const timer = window.setTimeout(() => {
			void recordHits({ query: term, can, href }).then((next) => {
				if (id !== request.current) return;
				setRecords(next);
				setLoading(false);
			});
		}, DEBOUNCE_MS);

		return () => window.clearTimeout(timer);
	}, [open, query, can, href]);

	useEffect(() => {
		if (activeIndex < 0) return;
		const options = list.current?.querySelectorAll('[role="option"]');
		options?.[activeIndex]?.scrollIntoView({ block: 'nearest' });
	}, [activeIndex]);

	const reset = (): void => {
		request.current += 1;
		setQuery('');
		setActiveModule(null);
		setRecords([]);
		setLoading(false);
		setHighlighted(0);
	};

	const changeOpen = (next: boolean): void => {
		if (!next) reset();
		onOpenChange(next);
	};

	const openResult = (result: SearchResult): void => {
		void navigate(result.href);
		changeOpen(false);
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			if (results.length === 0) return;
			setHighlighted(Math.min(activeIndex + 1, results.length - 1));
			return;
		}
		if (event.key === 'ArrowUp') {
			event.preventDefault();
			if (results.length === 0) return;
			setHighlighted(Math.max(activeIndex - 1, 0));
			return;
		}
		if (event.key === 'Enter' && current !== undefined) {
			event.preventDefault();
			openResult(current);
		}
	};

	return (
		<Dialog
			open={open}
			onOpenChange={changeOpen}
			title="Search"
			closeLabel="Close search"
			className="h-[min(33rem,calc(100dvh-4rem))] max-w-2xl overflow-hidden"
			classNames={{
				header: 'sr-only',
				content: 'gap-0 p-0',
				body: 'flex flex-col gap-0 overflow-hidden p-0',
				footer: 'items-center justify-start gap-4 border-t px-4 py-3 text-xs text-muted-foreground',
				close: 'top-3.5 size-9 [&_svg]:size-4',
			}}
			footer={<Hints />}
		>
			<div className="flex shrink-0 items-center gap-3 border-b p-3 pe-14">
				<div className="relative min-w-0 flex-1">
					<Input
						variant="ghost"
						size="lg"
						role="combobox"
						aria-label="Search workspace"
						aria-expanded={results.length > 0}
						aria-controls={results.length > 0 ? listId : undefined}
						aria-activedescendant={current === undefined ? undefined : `${listId}-${activeIndex}`}
						aria-autocomplete="list"
						placeholder="Search members, roles and pages…"
						autoComplete="off"
						spellCheck={false}
						autoFocus
						loading={loading}
						clearable
						clearLabel="Clear search"
						value={query}
						onChange={(event) => {
							setQuery(event.target.value);
							setActiveModule(null);
							setHighlighted(0);
						}}
						onKeyDown={handleKeyDown}
						classNames={{ input: 'ps-9' }}
					/>
					{/* Painted after the input: its root is positioned, so an earlier sibling would sit under it. */}
					<Search
						aria-hidden="true"
						className="pointer-events-none absolute inset-y-0 inset-s-3 my-auto size-4 text-muted-foreground"
					/>
				</div>
			</div>

			{trimmed !== '' && hits.length > 0 && (
				<div className="flex shrink-0 flex-wrap gap-1.5 border-b px-4 py-2.5">
					{hits.map((hit) => {
						const module = searchModuleOf(hit.module);
						const Icon = module.icon;
						const active = activeModule === hit.module;

						return (
							<Button
								key={hit.module}
								size="xs"
								variant={active ? 'secondary' : 'ghost'}
								aria-pressed={active}
								icon={<Icon />}
								className="font-normal"
								onClick={() => {
									setActiveModule(active ? null : hit.module);
									setHighlighted(0);
								}}
							>
								<span className="inline-flex items-center gap-1.5">
									{module.label}
									<span className="tabular-nums text-muted-foreground">{hit.total}</span>
								</span>
							</Button>
						);
					})}
				</div>
			)}

			{results.length === 0 ? (
				<div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-8 text-center text-sm">
					{loading ? (
						<Spinner size={1.5} label="Searching" />
					) : (
						<>
							<p className="font-medium">
								{trimmed === '' ? 'Search your workspace' : 'No results found'}
							</p>
							<p className="text-muted-foreground">
								{trimmed === ''
									? 'Look up members, roles and pages.'
									: `Nothing matched “${trimmed}”. Try another word.`}
							</p>
						</>
					)}
				</div>
			) : (
				<div
					ref={list}
					id={listId}
					role="listbox"
					aria-label="Search results"
					className="min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-py-2 py-1"
				>
					{results.map((result, index) => {
						const module = searchModuleOf(result.module);
						const Icon = module.icon;
						const active = index === activeIndex;

						return (
							<div
								key={result.id}
								id={`${listId}-${index}`}
								role="option"
								tabIndex={-1}
								aria-selected={active}
								data-highlighted={active ? '' : undefined}
								onPointerMove={() => setHighlighted(index)}
								onClick={() => openResult(result)}
								className={cn(row, 'cursor-pointer items-start gap-3 py-2.5 pe-4 leading-5')}
							>
								<span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-4">
									<Icon aria-hidden="true" />
								</span>
								<span className="flex min-w-0 flex-1 flex-col gap-0.5">
									<span className="flex min-w-0 items-center gap-2">
										<span className="truncate font-medium">
											<Highlight text={result.title} query={query} />
										</span>
										<Badge variant="soft" color="neutral" className="shrink-0 font-normal">
											{module.label}
										</Badge>
									</span>
									{result.subtitle !== undefined && result.subtitle !== '' && (
										<span className="truncate text-xs text-muted-foreground">
											<Highlight text={result.subtitle} query={query} />
										</span>
									)}
								</span>
							</div>
						);
					})}
				</div>
			)}

			<p role="status" className="sr-only">
				{results.length} results found.
			</p>
		</Dialog>
	);
};
