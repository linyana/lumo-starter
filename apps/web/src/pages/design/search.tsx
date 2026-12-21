import { ArrowDown, ArrowUp, ArrowUpRight, CornerDownLeft, FileText, Search } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { Button, Dialog, Input } from '@/components';
import { row } from '@/lib';
import { cn } from '@/lib/utils';
import { searchOf } from './search-query';
import { searchPages, type DesignSearchPage } from './search-pages';

type DesignSearchProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

const subscribeToDesktop = (onChange: () => void) => {
	const media = window.matchMedia('(min-width: 768px)');
	media.addEventListener('change', onChange);
	return () => media.removeEventListener('change', onChange);
};

const isDesktop = () => window.matchMedia('(min-width: 768px)').matches;

function Preview({ page, onOpen }: { page: DesignSearchPage; onOpen: () => void }) {
	const Stage = page.demo?.Stage;
	const props = page.demo?.props ?? {};

	return (
		<section
			data-slot="design-search-preview"
			aria-label={`${page.label} preview`}
			className="flex min-h-0 min-w-0 flex-1 flex-col border-s bg-background"
		>
			<div className="flex shrink-0 items-center justify-between gap-3 px-5 py-4">
				<div className="min-w-0">
					<p className="truncate text-sm font-medium">{page.label}</p>
					<p className="truncate text-xs text-muted-foreground">
						{Stage === undefined ? page.section : 'Preview'}
					</p>
				</div>
				<Button
					variant="ghost"
					size="sm"
					icon={<ArrowUpRight />}
					aria-label={`Open ${page.label}`}
					onClick={onOpen}
				/>
			</div>
			<div className="min-h-0 flex-1 overflow-auto overscroll-contain p-6">
				{Stage === undefined ? (
					<div className="flex min-h-full flex-col items-center justify-center gap-4 text-center">
						<FileText aria-hidden="true" className="size-6 text-muted-foreground" />
						<p className="max-w-[36ch] text-sm text-muted-foreground">{page.summary}</p>
						<Button variant="secondary" size="sm" onClick={onOpen}>
							Open {page.label}
						</Button>
					</div>
				) : (
					<div className="flex min-h-full flex-wrap items-center-safe justify-center-safe gap-2">
						<Stage props={props} />
					</div>
				)}
			</div>
		</section>
	);
}

function Hints() {
	return (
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
}

export const DesignSearch = ({ open, onOpenChange }: DesignSearchProps) => {
	const [query, setQuery] = useState('');
	const [highlighted, setHighlighted] = useState(0);
	const list = useRef<HTMLDivElement>(null);
	const navigate = useNavigate();
	const listId = `${useId()}-results`;
	const desktop = useSyncExternalStore(subscribeToDesktop, isDesktop, () => false);
	const results = useMemo(() => searchOf({ pages: searchPages, query }), [query]);
	const activeIndex = results.length === 0 ? -1 : Math.min(highlighted, results.length - 1);
	const current = activeIndex === -1 ? undefined : results[activeIndex];

	const openPage = (page: DesignSearchPage) => {
		void navigate(page.path);
		onOpenChange(false);
	};

	const reset = () => {
		setQuery('');
		setHighlighted(0);
	};

	useEffect(() => {
		if (activeIndex < 0) return;
		const options = list.current?.querySelectorAll('[role="option"]');
		options?.[activeIndex]?.scrollIntoView({ block: 'nearest' });
	}, [activeIndex]);

	const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			setHighlighted(Math.min(activeIndex + 1, results.length - 1));
			return;
		}
		if (event.key === 'ArrowUp') {
			event.preventDefault();
			setHighlighted(Math.max(activeIndex - 1, 0));
			return;
		}
		if (event.key === 'Enter' && current !== undefined) {
			event.preventDefault();
			openPage(current);
		}
	};

	return (
		<Dialog
			open={open}
			onOpenChange={(next) => {
				if (!next) reset();
				onOpenChange(next);
			}}
			title="Search"
			closeLabel="Close search"
			className="h-132 max-w-4xl overflow-hidden"
			classNames={{
				header: 'sr-only',
				content: 'gap-0 p-0',
				body: 'flex flex-col gap-0 overflow-hidden p-0',
				footer: 'items-center justify-start gap-4 border-t px-4 py-3 text-xs text-muted-foreground',
				// `sm` icon button puts the close centre 4px above the `lg` input's; 36px at top-3.5 lines them up.
				close: 'top-3.5 size-9 [&_svg]:size-4',
			}}
			footer={<Hints />}
		>
			<div className="flex shrink-0 items-center gap-3 border-b p-3 pe-14">
				<div className="relative min-w-0 flex-1">
					<Input
						size="lg"
						role="combobox"
						aria-label="Search design pages"
						aria-expanded={results.length > 0}
						aria-controls={results.length > 0 ? listId : undefined}
						aria-activedescendant={current === undefined ? undefined : `${listId}-${activeIndex}`}
						aria-autocomplete="list"
						placeholder="Search…"
						autoComplete="off"
						spellCheck={false}
						value={query}
						onChange={(event) => {
							setQuery(event.target.value);
							setHighlighted(0);
						}}
						onKeyDown={handleKeyDown}
						classNames={{ input: 'ps-9' }}
						clearable
						clearLabel="Clear search"
					/>
					{/* Painted after the input: its root is positioned, so an earlier sibling would sit under it. */}
					<Search
						aria-hidden="true"
						className="pointer-events-none absolute inset-y-0 inset-s-3 my-auto size-4 text-muted-foreground"
					/>
				</div>
			</div>
			<div className="flex min-h-0 flex-1">
				<div className="flex min-h-0 w-full flex-col md:w-72 md:shrink-0">
					<p className="shrink-0 px-4 pt-4 pb-2 text-xs text-muted-foreground">
						{results.length} {results.length === 1 ? 'page' : 'pages'}
					</p>
					{results.length === 0 ? (
						<div className="flex flex-col items-center gap-3 px-4 py-8 text-center text-sm">
							<p className="text-muted-foreground">No pages found. Try another name.</p>
							<Button variant="secondary" size="sm" onClick={reset}>
								Clear search
							</Button>
						</div>
					) : (
						<div
							ref={list}
							id={listId}
							role="listbox"
							aria-label="Pages"
							className="min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-py-2 py-1"
						>
							{results.map((page, index) => (
								<div
									key={page.path}
									id={`${listId}-${index}`}
									role="option"
									tabIndex={-1}
									aria-selected={index === activeIndex}
									data-highlighted={index === activeIndex ? '' : undefined}
									data-selected={index === activeIndex ? '' : undefined}
									onPointerMove={() => setHighlighted(index)}
									onClick={() => openPage(page)}
									className={cn(row, 'cursor-pointer flex-col gap-1 py-3 pe-4')}
								>
									<span className="font-medium">{page.label}</span>
									<span className="text-xs text-muted-foreground capitalize">{page.section}</span>
								</div>
							))}
						</div>
					)}
					<p role="status" className="sr-only">
						{results.length} pages found.
					</p>
				</div>
				{desktop &&
					(current === undefined ? (
						<div
							className={cn(
								'flex flex-1 items-center justify-center border-s bg-muted/30 p-6',
								'text-sm text-muted-foreground',
							)}
						>
							Search for a page to see its preview.
						</div>
					) : (
						<Preview key={current.path} page={current} onOpen={() => openPage(current)} />
					))}
			</div>
		</Dialog>
	);
};

export const SearchShortcut = ({ children }: { children: ReactNode }) => (
	<kbd
		aria-hidden="true"
		className={cn(
			'ms-auto inline-flex h-5 shrink-0 items-center rounded-sm border bg-muted/60 px-1',
			'font-sans text-xs leading-none text-muted-foreground',
		)}
	>
		{children}
	</kbd>
);
