import type { ProviderModelCandidate } from '@lumo/shared';
import { Check, Ellipsis, FlaskConical, Plus, RefreshCw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button, Input, Menu, Skeleton, Spinner, Toggle, Tooltip } from '@/components';
import { cn } from '@/lib';

const MAKER_ORDER = [
	'Anthropic',
	'OpenAI',
	'Google',
	'DeepSeek',
	'xAI',
	'Qwen',
	'Moonshot AI',
	'Zhipu',
	'MiniMax',
	'Mistral',
	'Meta',
	'Cohere',
	'Other',
] as const;

type MakerLabel = (typeof MAKER_ORDER)[number];

const MAKER_WORDS: { label: MakerLabel; words: string[] }[] = [
	{ label: 'Anthropic', words: ['claude', 'anthropic'] },
	{
		label: 'OpenAI',
		words: ['gpt', 'chatgpt', 'openai', 'codex', 'davinci', 'o1', 'o3', 'o4'],
	},
	{ label: 'Google', words: ['gemini', 'gemma', 'google', 'palm', 'imagen', 'veo'] },
	{ label: 'DeepSeek', words: ['deepseek'] },
	{ label: 'xAI', words: ['grok', 'xai'] },
	{ label: 'Qwen', words: ['qwen', 'qwq', 'alibaba'] },
	{ label: 'Moonshot AI', words: ['kimi', 'moonshot'] },
	{ label: 'Zhipu', words: ['glm', 'chatglm', 'zhipu', 'codegeex', 'zai'] },
	{ label: 'MiniMax', words: ['minimax', 'abab'] },
	{
		label: 'Mistral',
		words: [
			'mistral',
			'codestral',
			'pixtral',
			'magistral',
			'devstral',
			'mixtral',
			'ministral',
			'voxtral',
		],
	},
	{ label: 'Meta', words: ['llama', 'meta'] },
	{ label: 'Cohere', words: ['cohere', 'command', 'aya'] },
];

const makerOf = ({ model }: { model: ProviderModelCandidate }): MakerLabel => {
	const haystack = `${model.id} ${model.name ?? ''}`.toLowerCase();
	const tokens = haystack.split(/[-_/:@[\]\s.]+/).filter((token) => token !== '');

	for (const { label, words } of MAKER_WORDS) {
		if (words.some((word) => tokens.some((token) => token === word || token.startsWith(word)))) {
			return label;
		}
	}

	return 'Other';
};

type Version = { parts: number[]; snapshot: string; preview: boolean };

const NUM = /^\d+(?:\.\d+)*$/;
const SIZE = /^(?:[a-z]?\d+(?:\.\d+)?|\d+x\d+(?:\.\d+)?)[bmkte]$/;
const TAIL = /^([a-z][a-z.]*?[a-z])(\d+(?:\.\d+)*)$|^([a-z])(\d+(?:\.\d+)*)$/;
const HEAD = /^(\d+(?:\.\d+)*)([a-z]+)$/;
const PREVIEW = new Set(['preview', 'exp', 'experimental', 'beta', 'alpha']);

const versionOf = ({ text }: { text: string }): Version => {
	const words = text
		.toLowerCase()
		.trim()
		.split(/[-_/:@[\]\s]+/);
	const snapshot = new Set<number>();

	words.forEach((word, index) => {
		if (/^\d+$/.test(word) && (word.length >= 4 || (word.length >= 2 && word[0] === '0'))) {
			snapshot.add(index);
		}
	});
	words.forEach((word, index) => {
		const next = words[index + 1] ?? '';
		if (
			!snapshot.has(index) &&
			/^\d\d$/.test(word) &&
			(snapshot.has(index - 1) || /^(?:19|20)\d\d$/.test(next))
		) {
			snapshot.add(index);
		}
	});

	const version: Version = { parts: [], snapshot: '', preview: false };
	const add = (part: string): void => {
		version.parts.push(...part.split('.').map((value) => Number.parseInt(value, 10) || 0));
	};

	words.forEach((word, index) => {
		if (word === '' || word === 'latest') return;
		if (snapshot.has(index)) {
			version.snapshot += (version.snapshot === '' ? '' : '-') + word;
			return;
		}
		if (PREVIEW.has(word)) {
			version.preview = true;
			return;
		}
		if (NUM.test(word)) {
			add(word);
			return;
		}
		if (SIZE.test(word)) return;

		const tail = TAIL.exec(word);
		if (tail !== null) {
			add(tail[2] ?? tail[4] ?? '');
			return;
		}
		const head = HEAD.exec(word);
		if (head !== null) add(head[1] ?? '');
	});

	return version;
};

const newer = ({ a, b }: { a: Version; b: Version }): number => {
	const length = Math.min(a.parts.length, b.parts.length);
	for (let i = 0; i < length; i++) {
		const left = a.parts[i] ?? 0;
		const right = b.parts[i] ?? 0;
		if (left !== right) return right - left;
	}
	if (a.parts.length !== b.parts.length) return b.parts.length - a.parts.length;
	if (a.preview !== b.preview) return a.preview ? 1 : -1;
	if ((a.snapshot === '') !== (b.snapshot === '')) return a.snapshot === '' ? -1 : 1;
	if (a.snapshot === b.snapshot) return 0;
	return a.snapshot > b.snapshot ? -1 : 1;
};

const shownName = ({ model }: { model: Pick<ProviderModelCandidate, 'id' | 'name'> }): string =>
	model.name !== undefined && model.name !== '' && model.name !== model.id ? model.name : model.id;

const versionFor = ({ model }: { model: ProviderModelCandidate }): Version => {
	const first = versionOf({ text: shownName({ model }) });
	if (first.parts.length > 0 || model.name === undefined) return first;
	return versionOf({ text: model.id });
};

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

type ModelGroup = { key: string; label: string; models: ProviderModelCandidate[] };

const groupModels = ({ models }: { models: ProviderModelCandidate[] }): ModelGroup[] => {
	const buckets = new Map<
		MakerLabel,
		{ order: number; model: ProviderModelCandidate; version: Version }[]
	>();

	models.forEach((model, order) => {
		const label = makerOf({ model });
		const entry = { order, model, version: versionFor({ model }) };
		const bucket = buckets.get(label);
		if (bucket === undefined) buckets.set(label, [entry]);
		else bucket.push(entry);
	});

	return [...buckets.entries()]
		.sort((a, b) => MAKER_ORDER.indexOf(a[0]) - MAKER_ORDER.indexOf(b[0]))
		.map(([label, entries]) => ({
			key: label,
			label,
			models: [...entries]
				.sort((a, b) => {
					if (label === 'Other') {
						const byName = collator.compare(
							shownName({ model: a.model }),
							shownName({ model: b.model }),
						);
						return byName === 0 ? a.order - b.order : byName;
					}
					return newer({ a: a.version, b: b.version }) || a.order - b.order;
				})
				.map((entry) => entry.model),
		}));
};

const matches = ({ model, needle }: { model: ProviderModelCandidate; needle: string }): boolean => {
	if (needle === '') return true;
	return (
		model.id.toLowerCase().includes(needle) || (model.name ?? '').toLowerCase().includes(needle)
	);
};

type ProviderModelPickerProps = {
	catalog: ProviderModelCandidate[] | null;
	picked: string[];
	onPickedChange: (ids: string[]) => void;
	tested: Record<string, { ok: boolean; message?: string }>;
	fetching: boolean;
	testing: boolean;
	onFetch: () => void;
	onTest: () => void;
};

export const ProviderModelPicker = ({
	catalog,
	picked,
	onPickedChange,
	tested,
	fetching,
	testing,
	onFetch,
	onTest,
}: ProviderModelPickerProps) => {
	const [filter, setFilter] = useState('');
	const [expanded, setExpanded] = useState(false);

	const query = filter.trim();
	const needle = query.toLowerCase();
	const pickedSet = useMemo(() => new Set(picked), [picked]);
	const catalogModels = catalog ?? [];
	const catalogIds = useMemo(
		() => new Set(catalogModels.map((model) => model.id)),
		[catalogModels],
	);
	const filtered = useMemo(
		() => catalogModels.filter((model) => matches({ model, needle })),
		[catalogModels, needle],
	);
	const unlisted = picked.filter(
		(id) => !catalogIds.has(id) && (needle === '' || id.toLowerCase().includes(needle)),
	);
	const filteredSelected = filtered.filter((model) => pickedSet.has(model.id));
	const selectedCount = filteredSelected.length + unlisted.length;
	const limit = Math.max(10, selectedCount);
	const uncapped = expanded || needle !== '';
	const visibleUnselected = uncapped
		? filtered.filter((model) => !pickedSet.has(model.id))
		: filtered
				.filter((model) => !pickedSet.has(model.id))
				.slice(0, Math.max(0, limit - selectedCount));
	const visibleIds = new Set([
		...filteredSelected.map((model) => model.id),
		...visibleUnselected.map((model) => model.id),
	]);
	const shown = filtered.filter((model) => visibleIds.has(model.id));
	const groups = useMemo(() => groupModels({ models: shown }), [shown]);
	const hiddenCount = filtered.length - filteredSelected.length - visibleUnselected.length;
	const sections = groups.length + (unlisted.length > 0 ? 1 : 0);
	const totalSections =
		new Set(catalogModels.map((model) => makerOf({ model }))).size +
		(picked.some((id) => !catalogIds.has(id)) ? 1 : 0);

	const toggle = ({ id, pressed }: { id: string; pressed: boolean }): void => {
		const next = pressed
			? pickedSet.has(id)
				? picked
				: [...picked, id]
			: picked.filter((item) => item !== id);
		onPickedChange(next);
	};

	const selectAllFiltered = (): void => {
		onPickedChange([...new Set([...picked, ...filtered.map((model) => model.id)])]);
	};

	const clearPicked = (): void => {
		onPickedChange([]);
	};

	const allFilteredPicked = filtered.every((model) => pickedSet.has(model.id));

	const addId = ({ id }: { id: string }): void => {
		if (id === '' || pickedSet.has(id)) return;
		onPickedChange([...picked, id]);
		setFilter('');
	};

	const canAdd = needle !== '' && !catalogIds.has(query) && !pickedSet.has(query);

	const chip = ({ model }: { model: ProviderModelCandidate }) => {
		const selected = pickedSet.has(model.id);
		const busy = testing && selected;
		const result = tested[model.id];
		const label = shownName({ model });
		const title = [
			label === model.id ? undefined : model.id,
			result === undefined ? undefined : result.ok ? 'Answered' : (result.message ?? 'Failed'),
		]
			.filter((part) => part !== undefined)
			.join('\n');

		return (
			<Toggle
				key={model.id}
				variant="outline"
				size="sm"
				pressed={selected}
				aria-busy={busy || undefined}
				onPressedChange={(pressed) => toggle({ id: model.id, pressed })}
				title={title === '' ? undefined : title}
				aria-label={[
					label,
					selected ? 'picked' : undefined,
					result === undefined ? undefined : result.ok ? 'answered' : 'failed',
				]
					.filter((part) => part !== undefined)
					.join(', ')}
				className={cn(
					'max-w-full',
					result?.ok === true
						? selected
							? 'bg-success/80 text-white'
							: 'bg-success/20 text-success'
						: result?.ok === false
							? selected
								? 'bg-destructive/80 text-white'
								: 'bg-destructive/20 text-destructive'
							: undefined,
				)}
			>
				{busy ? (
					<Spinner size={1} label={null} />
				) : (
					selected && <Check aria-hidden="true" className="size-3.5 shrink-0" />
				)}
				<span className="min-w-0 truncate">{label}</span>
			</Toggle>
		);
	};

	const unlistedChip = ({ id }: { id: string }) => {
		const result = tested[id];
		const selected = pickedSet.has(id);
		const busy = testing && selected;
		const title = [
			'Added manually',
			result === undefined ? undefined : result.ok ? 'Answered' : (result.message ?? 'Failed'),
		]
			.filter((part) => part !== undefined)
			.join('\n');

		return (
			<Toggle
				key={id}
				variant="outline"
				size="sm"
				pressed={selected}
				aria-busy={busy || undefined}
				onPressedChange={(pressed) => toggle({ id, pressed })}
				title={title}
				aria-label={[
					id,
					selected ? 'picked' : undefined,
					'added manually',
					result === undefined ? undefined : result.ok ? 'answered' : 'failed',
				]
					.filter((part) => part !== undefined)
					.join(', ')}
				className={cn(
					'max-w-full',
					result?.ok === true
						? selected
							? 'bg-success/80 text-white'
							: 'bg-success/20 text-success'
						: result?.ok === false
							? selected
								? 'bg-destructive/80 text-white'
								: 'bg-destructive/20 text-destructive'
							: undefined,
				)}
			>
				{busy ? (
					<Spinner size={1} label={null} />
				) : (
					selected && <Check aria-hidden="true" className="size-3.5 shrink-0" />
				)}
				<span className="min-w-0 truncate">{id}</span>
			</Toggle>
		);
	};

	const hasCatalog = catalog !== null && catalog.length > 0;

	return (
		<div className="space-y-2">
			<div className="flex flex-wrap items-center gap-1">
				<Input
					icon={<Search />}
					value={filter}
					onChange={(event) => setFilter(event.target.value)}
					onKeyDown={(event) => {
						if (event.key !== 'Enter' || !canAdd) return;
						event.preventDefault();
						addId({ id: query });
					}}
					placeholder={hasCatalog ? `Search ${catalog.length} models` : 'Search or add a model ID'}
					aria-label="Search models"
					className="min-w-0 flex-1"
				/>
				{canAdd && (
					<Tooltip content={`Add “${query}” as a model ID`}>
						<Button
							variant="ghost"
							icon={<Plus />}
							aria-label={`Add “${query}” as a model ID`}
							onClick={() => addId({ id: query })}
						/>
					</Tooltip>
				)}
				<Tooltip content="Ask the vendor for its model list with the endpoint and key above.">
					<Button variant="ghost" loading={fetching} icon={<RefreshCw />} onClick={onFetch} />
				</Tooltip>
				<Tooltip
					content={
						picked.length === 0
							? 'Pick a model first.'
							: 'Send a tiny request to each picked model.'
					}
				>
					<Button
						variant="ghost"
						loading={testing}
						icon={<FlaskConical />}
						disabled={picked.length === 0}
						focusableWhenDisabled={picked.length === 0}
						onClick={onTest}
					/>
				</Tooltip>
				<Menu
					align="end"
					trigger={
						<Button variant="ghost" icon={<Ellipsis />} aria-label="Model selection actions" />
					}
					items={[
						{
							label: 'Select all',
							disabled: filtered.length === 0 || allFilteredPicked,
							onClick: selectAllFiltered,
						},
						{
							label: 'Clear',
							disabled: picked.length === 0,
							onClick: clearPicked,
						},
					]}
				/>
			</div>

			<div className="rounded-md border border-dashed p-3">
				{fetching && sections === 0 ? (
					<div aria-busy="true" className="flex flex-wrap gap-1.5">
						<span className="sr-only">Fetching models…</span>
						{['w-28', 'w-36', 'w-24', 'w-40', 'w-32', 'w-24', 'w-36', 'w-28'].map(
							(width, index) => (
								<Skeleton key={`${width}-${index}`} className={`h-8 ${width}`} />
							),
						)}
					</div>
				) : (
					<div className="space-y-2">
						<div className="space-y-3">
							{groups.map((group) => (
								<section key={group.key} className="space-y-1.5">
									{totalSections > 1 && (
										<h4 className="text-xs font-medium text-muted-foreground">{group.label}</h4>
									)}
									<div className="flex flex-wrap gap-1.5">
										{group.models.map((model) => chip({ model }))}
									</div>
								</section>
							))}

							{unlisted.length > 0 && (
								<section className="space-y-1.5">
									{totalSections > 1 && (
										<h4 className="text-xs font-medium text-muted-foreground">Added manually</h4>
									)}
									<div className="flex flex-wrap gap-1.5">
										{unlisted.map((id) => unlistedChip({ id }))}
									</div>
								</section>
							)}

							{needle !== '' && filtered.length === 0 && unlisted.length === 0 && (
								<p className="py-2 text-center text-sm text-muted-foreground">
									No model matches “{query}”.
								</p>
							)}

							{catalog !== null && catalog.length === 0 && !canAdd && (
								<p className="py-2 text-center text-sm text-muted-foreground">
									The vendor listed no models. Check the endpoint and protocol, or search for a
									model ID to add it.
								</p>
							)}

							{catalog === null && unlisted.length === 0 && !canAdd && (
								<p className="py-2 text-center text-sm text-muted-foreground">
									No vendor list yet. Fetch the vendor's models to pick from them, or search for a
									model ID to add it.
								</p>
							)}

							{catalog === null && unlisted.length > 0 && (
								<p className="text-center text-sm text-muted-foreground">
									No vendor list yet. Fetch the vendor's models to pick from them.
								</p>
							)}
						</div>

						{hiddenCount > 0 && (
							<Button variant="ghost" size="sm" onClick={() => setExpanded(true)}>
								Show {hiddenCount} more…
							</Button>
						)}
					</div>
				)}
			</div>
		</div>
	);
};
