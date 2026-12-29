import {
	createProviderSchema,
	PROVIDER_API_KEY_MAX,
	PROVIDER_BASE_URL_MAX,
	PROVIDER_PRESETS,
	providerPresetEndpoint,
	providerPresetProtocol,
	PROVIDER_SLUG_MAX,
	type CreateProviderInput,
	type ProviderKind,
	type ProviderModelCandidate,
	type ProviderPreset,
	type ProviderProbeInput,
	type ProviderProtocol,
} from '@lumo/shared';
import { Check, Plus, TriangleAlert } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { providerApi } from '@/api';
import {
	BrandIcon,
	Button,
	Checkbox,
	Dialog,
	Field,
	Form,
	Input,
	ScrollArea,
	Segmented,
	Tabs,
	useForm,
	useWatch,
} from '@/components';
import { useHttp } from '@/hooks';
import { toApiError } from '@/lib';
import { PROTOCOL_OPTIONS } from '../common/protocol';

type IPropsType = {
	onCreated: () => void;
};

type Pick = ProviderPreset | 'custom';

type ProbeNote = { ok: boolean; message: string } | null;

const KIND_SECTIONS: { kind: ProviderKind; title: string; hint: string }[] = [
	{ kind: 'vendor', title: 'Vendors', hint: "The makers' own APIs" },
	{ kind: 'relay', title: 'Relays', hint: 'One key, many vendors' },
];

const DIALOG_FRAME = {
	content: 'gap-0 py-0',
	header: 'px-6 pt-6 pb-4',
	body: 'px-6 pb-5',
	footer: 'border-t bg-muted/20 px-6 py-4',
};

const ROW = 'grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-x-4 gap-y-1';
const FIELD_ROW = `${ROW} [&>*:first-child]:justify-end [&>*:first-child]:pt-[calc((var(--control-h-md)-1.25rem)/2)] [&>*:not(:first-child)]:col-start-2`;

const parseModelIds = (text: string): string[] => [
	...new Set(
		text
			.split(/[,\n]/)
			.map((id) => id.trim())
			.filter((id) => id !== ''),
	),
];

const hostOf = (url: string): string => {
	try {
		return new URL(url).host;
	} catch {
		return url;
	}
};

const matchesQuery = ({ preset, query }: { preset: ProviderPreset; query: string }): boolean => {
	const needle = query.trim().toLowerCase();
	if (needle === '') return true;

	return [
		preset.name,
		preset.id,
		preset.short,
		preset.note,
		preset.chat,
		preset.responses,
		preset.anthropic,
	]
		.filter((part): part is string => part !== undefined)
		.some((part) => part.toLowerCase().includes(needle));
};

const PickerDialog = ({
	open,
	onOpenChange,
	onPick,
	children,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onPick: (pick: Pick) => void;
	children?: ReactNode;
}) => {
	const [query, setQuery] = useState('');
	const [customHidden, setCustomHidden] = useState(false);
	const observerRef = useRef<IntersectionObserver | null>(null);
	const shown = PROVIDER_PRESETS.filter((preset) => matchesQuery({ preset, query }));

	const observeCustomSection = useCallback((node: HTMLElement | null) => {
		observerRef.current?.disconnect();
		observerRef.current = null;
		if (node === null) return;

		const observer = new IntersectionObserver(
			([entry]) => setCustomHidden(entry?.isIntersecting === false),
			{ threshold: 0 },
		);
		observer.observe(node);
		observerRef.current = observer;
	}, []);

	return (
		<Dialog
			open={open}
			onOpenChange={onOpenChange}
			title="Add provider"
			description="Pick a vendor to connect, or set up any OpenAI or Anthropic compatible endpoint."
			className="w-[64rem] max-w-[calc(100dvw-2rem)]"
			classNames={DIALOG_FRAME}
			footer={
				<Button variant="outline" onClick={() => onOpenChange(false)}>
					Cancel
				</Button>
			}
		>
			<div className="flex items-center">
				<Input
					value={query}
					onChange={(event) => setQuery(event.target.value)}
					placeholder="Find a vendor"
					aria-label="Find a vendor"
					clearable
					className="min-w-0 flex-1"
				/>
				<motion.div
					initial={false}
					animate={{ width: customHidden ? 'auto' : 0, marginLeft: customHidden ? 8 : 0 }}
					transition={{ duration: 0.1, ease: 'easeInOut', delay: customHidden ? 0 : 0.1 }}
					className="overflow-hidden"
				>
					<motion.div
						initial={false}
						animate={{ y: customHidden ? 0 : '100%' }}
						transition={{
							duration: 0.1,
							ease: 'easeOut',
							delay: customHidden ? 0.1 : 0,
						}}
					>
						<Button
							variant="outline"
							icon={<Plus className="size-4" />}
							onClick={() => onPick('custom')}
						>
							Custom provider
						</Button>
					</motion.div>
				</motion.div>
			</div>

			<ScrollArea height={440} className="-mx-6 mt-3">
				<div className="space-y-4 px-6 pb-2">
					<section ref={observeCustomSection} className="space-y-2">
						<div className="flex items-baseline gap-2">
							<h3 className="text-xs font-medium">Custom</h3>
							<span className="text-xs text-muted-foreground">
								Any OpenAI or Anthropic compatible endpoint
							</span>
						</div>
						<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
							<Button
								variant="ghost"

								icon={<BrandIcon name="generic" className="size-4" />}
								className="justify-start"
								onClick={() => onPick('custom')}
							>
								Custom provider
							</Button>
						</div>
					</section>

					{KIND_SECTIONS.map(({ kind, title, hint }) => {
						const items = shown.filter((preset) => preset.kind === kind);
						if (items.length === 0) return null;

						return (
							<section key={kind} className="space-y-2">
								<div className="flex items-baseline gap-2">
									<h3 className="text-xs font-medium">{title}</h3>
									{hint !== '' && <span className="text-xs text-muted-foreground">{hint}</span>}
								</div>
								<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
									{items.map((preset) => (
										<Button
											key={preset.id}
											variant="ghost"

											icon={<BrandIcon name={preset.icon} className="size-4" />}
											className="justify-start"
											title={preset.note ?? preset.name}
											onClick={() => onPick(preset)}
										>
											<span className="truncate">{preset.short ?? preset.name}</span>
										</Button>
									))}
								</div>
							</section>
						);
					})}

					{shown.length === 0 && (
						<div className="space-y-2 py-6 text-center">
							<p className="text-sm text-muted-foreground">Nothing called “{query.trim()}”.</p>
							<Button variant="link" onClick={() => onPick('custom')}>
								Add it as a custom provider
							</Button>
						</div>
					)}
				</div>
			</ScrollArea>
			{children}
		</Dialog>
	);
};

const EditorDialog = ({
	preset,
	onOpenChange,
	onCreated,
}: {
	preset: ProviderPreset | null;
	onOpenChange: (open: boolean) => void;
	onCreated: () => void;
}) => {
	const form = useForm();
	const defaultProtocol = preset === null ? 'chat' : providerPresetProtocol(preset);
	const protocol = useWatch<ProviderProtocol>({ form, name: 'protocol' }) ?? defaultProtocol;
	const placeholder =
		providerPresetEndpoint({ preset, protocol }) ??
		(protocol === 'anthropic' ? 'https://api.anthropic.com' : 'https://api.openai.com/v1');

	const [testNote, setTestNote] = useState<ProbeNote>(null);
	const [testing, setTesting] = useState(false);
	const [tested, setTested] = useState<Record<string, { ok: boolean; message?: string }>>({});
	const [fetching, setFetching] = useState(false);
	const [modelsError, setModelsError] = useState<string | null>(null);
	const [models, setModels] = useState<ProviderModelCandidate[] | null>(null);
	const [modelText, setModelText] = useState('');
	const [filter, setFilter] = useState('');
	const modelIds = parseModelIds(modelText);

	const initial = {
		name: preset?.name ?? '',
		...(preset === null ? {} : { vendor: preset.id }),
		protocol: defaultProtocol,
		enabled: true,
	};

	const { loading: saving, fetchData } = useHttp({
		form,
		endpoint: providerApi.create,
		successMessage: 'Provider added',
		onSuccess: () => {
			onOpenChange(false);
			onCreated();
		},
	});

	const probeInput = (): ProviderProbeInput | null => {
		const values = form.values();
		const nextProtocol =
			typeof values.protocol === 'string' ? (values.protocol as ProviderProtocol) : defaultProtocol;
		const typed = typeof values.baseUrl === 'string' ? values.baseUrl.trim() : '';
		const baseUrl =
			typed !== '' ? typed : providerPresetEndpoint({ preset, protocol: nextProtocol });
		if (baseUrl === undefined) return null;

		const key = typeof values.apiKey === 'string' ? values.apiKey.trim() : '';
		return key === ''
			? { protocol: nextProtocol, baseUrl }
			: { protocol: nextProtocol, baseUrl, apiKey: key };
	};

	const testModels = async (): Promise<void> => {
		const input = probeInput();
		if (input === null) {
			setTestNote({ ok: false, message: 'Enter an endpoint first' });
			return;
		}
		if (modelIds.length === 0) {
			setTestNote({ ok: false, message: 'Pick a model first' });
			return;
		}

		setTesting(true);
		setTestNote(null);
		try {
			const result = await providerApi.test({ ...input, models: modelIds });
			setTested(Object.fromEntries(result.results.map((item) => [item.modelId, item])));
			const bad = result.results.filter((item) => !item.ok);
			const first = bad[0];
			setTestNote(
				first === undefined
					? { ok: true, message: `All ${result.results.length} models answered` }
					: {
							ok: false,
							message: `${bad.length} of ${result.results.length} models didn't answer; ${first.modelId}: ${first.message ?? 'failed'}`,
						},
			);
		} catch (cause) {
			setTested({});
			setTestNote({ ok: false, message: toApiError(cause).message });
		} finally {
			setTesting(false);
		}
	};

	const fetchModels = async (): Promise<void> => {
		const input = probeInput();
		if (input === null) {
			setModelsError('Enter an endpoint first');
			return;
		}

		setFetching(true);
		setModelsError(null);
		setModels(null);
		setTested({});
		try {
			const result = await providerApi.models(input);
			setModels(result.models);
			setFilter('');
		} catch (cause) {
			setModelsError(toApiError(cause).message);
		} finally {
			setFetching(false);
		}
	};

	const filtered = (models ?? []).filter((model) => {
		const needle = filter.trim().toLowerCase();
		if (needle === '') return true;
		return (
			model.id.toLowerCase().includes(needle) || (model.name ?? '').toLowerCase().includes(needle)
		);
	});

	const toggleModel = ({ id, checked }: { id: string; checked: boolean }): void => {
		setModelText((current) => {
			const ids = parseModelIds(current);
			const next = checked ? [...ids, id] : ids.filter((item) => item !== id);
			return next.join(', ');
		});
	};

	const selectShown = (): void => {
		setModelText((current) => {
			const ids = parseModelIds(current);
			const shown = filtered.map((model) => model.id);
			return [...new Set([...ids, ...shown])].join(', ');
		});
	};

	const submit = async (values: CreateProviderInput): Promise<boolean> => {
		const nextProtocol = values.protocol ?? defaultProtocol;
		const baseUrl = values.baseUrl ?? providerPresetEndpoint({ preset, protocol: nextProtocol });
		const byId = new Map((models ?? []).map((model) => [model.id, model]));
		const pickedModels = modelIds.map((id) => {
			const name = byId.get(id)?.name;
			return name === undefined ? { modelId: id } : { modelId: id, name };
		});

		const result = await fetchData({
			...values,
			...(baseUrl === undefined ? {} : { baseUrl }),
			models: pickedModels,
		});
		return result?.ok === true;
	};

	return (
		<Dialog
			open
			onOpenChange={onOpenChange}
			title={
				<span className="flex items-center gap-2">
					<BrandIcon name={preset?.icon ?? 'generic'} className="size-5" />
					{preset?.name ?? 'Custom provider'}
				</span>
			}
			description={
				<span className="flex flex-wrap items-center gap-x-2 gap-y-1">
					<span>{preset?.note ?? 'Connect any OpenAI or Anthropic compatible endpoint.'}</span>
					{preset?.website !== undefined && (
						<a
							href={preset.website}
							target="_blank"
							rel="noreferrer"
							className="underline decoration-dotted underline-offset-2 hover:text-foreground"
						>
							{hostOf(preset.website)} ↗
						</a>
					)}
				</span>
			}
			className="w-[52rem] max-w-[calc(100dvw-2rem)]"
			classNames={DIALOG_FRAME}
			footer={
				<>
					<Button variant="outline" disabled={saving} onClick={() => onOpenChange(false)}>
						Cancel
					</Button>
					<Button loading={saving} onClick={form.submit}>
						Add provider
					</Button>
				</>
			}
		>
			<Form form={form} schema={createProviderSchema} initial={initial} onSubmit={submit}>
				<Tabs
					ariaLabel="Provider settings"
					variant="rounded"
					classNames={{ list: 'w-full', tab: 'flex-1' }}
					size="sm"
					items={[
						{
							value: 'general',
							label: 'General',
							content: (
								<div className="space-y-3">
									<Field
										name="name"
										label="Name"
										description="How this provider appears across the workspace."
										className={FIELD_ROW}
									>
										<Input placeholder={preset?.name ?? 'My relay'} />
									</Field>

									<Field
										name="baseUrl"
										label="Endpoint"
										description="Leave empty to use the default endpoint shown in the field."
										className={FIELD_ROW}
									>
										<Input
											spellCheck={false}
											maxLength={PROVIDER_BASE_URL_MAX}
											placeholder={placeholder}
											clearable
										/>
									</Field>

									<Field
										name="apiKey"
										label="API key"
										className={FIELD_ROW}
										description={
											<span>
												{preset?.noKey === true
													? 'Optional for this provider: its local or free models need no key.'
													: 'Stored encrypted; only its first four and last four characters are shown later.'}
												{preset?.keysUrl !== undefined && (
													<>
														{' '}
														<a
															href={preset.keysUrl}
															target="_blank"
															rel="noreferrer"
															className="underline decoration-dotted underline-offset-2 hover:text-foreground"
														>
															Get a key ↗
														</a>
													</>
												)}
											</span>
										}
									>
										<Input
											type="password"
											autoComplete="new-password"
											maxLength={PROVIDER_API_KEY_MAX}

											placeholder={
												preset?.keyHint ??
												(preset?.noKey === true ? 'Optional' : 'Paste the API key')
											}
										/>
									</Field>

									<Field
										label="Models"
										description="Type model IDs separated by commas, or fetch the vendor's list and pick from it. Only picked models are added."
										className={FIELD_ROW}
									>
										<div className="space-y-2">
											<div className="flex flex-wrap items-center gap-2">
												<Input
													value={modelText}
													onChange={(event) => setModelText(event.target.value)}
													placeholder="e.g. gpt-5.5, claude-sonnet-5"
													aria-label="Model IDs"
													className="min-w-0 flex-1"
												/>
												<Button
													variant="outline"

													loading={fetching}
													onClick={fetchModels}
												>
													Fetch models
												</Button>
												<Button variant="outline" loading={testing} onClick={testModels}>
													Test models
												</Button>
											</div>

											{testNote !== null && (
												<span
													className={
														testNote.ok
															? 'inline-flex items-center gap-1 text-xs text-success'
															: 'inline-flex items-start gap-1 text-xs text-destructive'
													}
												>
													{testNote.ok ? (
														<Check aria-hidden="true" className="size-3.5 shrink-0" />
													) : (
														<TriangleAlert aria-hidden="true" className="size-3.5 shrink-0" />
													)}
													<span>{testNote.message}</span>
												</span>
											)}

											{modelsError !== null && (
												<p className="text-xs text-destructive">{modelsError}</p>
											)}

											{models !== null && models.length === 0 && (
												<p className="text-xs text-muted-foreground">
													The vendor listed no models. Check the endpoint and protocol, or add
													models later.
												</p>
											)}

											{models !== null && models.length > 0 && (
												<div className="space-y-2">
													<div className="flex flex-wrap items-center gap-2">
														<Input
															value={filter}
															onChange={(event) => setFilter(event.target.value)}
															placeholder={`Filter ${models.length} models`}
															aria-label="Filter models"
															clearable
															className="min-w-0 flex-1"
														/>
														<span className="text-xs text-muted-foreground">
															{modelIds.length} picked
														</span>
														<Button variant="ghost" onClick={selectShown}>
															Select all
														</Button>
														<Button variant="ghost" onClick={() => setModelText('')}>
															Clear
														</Button>
													</div>

													{filtered.length === 0 ? (
														<p className="text-xs text-muted-foreground">
															No model matches “{filter.trim()}”.
														</p>
													) : (
														<ScrollArea
															height={220}
															className="rounded-md border border-border pe-1"
														>
															<div className="space-y-1.5 p-2">
																{filtered.map((model) => {
																	const result = tested[model.id];
																	return (
																		<Checkbox
																			key={model.id}
																			label={
																				<span className="flex min-w-0 items-start justify-between gap-2">
																					<span className="block min-w-0">
																						{model.name ?? model.id}
																						{model.name !== undefined && (
																							<span className="block font-mono text-[11px] text-muted-foreground">
																								{model.id}
																							</span>
																						)}
																					</span>
																					{result !== undefined && (
																						<span
																							aria-label={result.ok ? 'Answered' : 'Failed'}
																							title={result.message}
																							className={
																								result.ok ? 'text-success' : 'text-destructive'
																							}
																						>
																							{result.ok ? (
																								<Check
																									aria-hidden="true"
																									className="size-3.5 shrink-0"
																								/>
																							) : (
																								<TriangleAlert
																									aria-hidden="true"
																									className="size-3.5 shrink-0"
																								/>
																							)}
																						</span>
																					)}
																				</span>
																			}
																			value={modelIds.includes(model.id)}
																			onChange={(checked) => toggleModel({ id: model.id, checked })}
																		/>
																	);
																})}
															</div>
														</ScrollArea>
													)}
												</div>
											)}
										</div>
									</Field>
								</div>
							),
						},
						{
							value: 'advanced',
							label: 'Advanced',
							content: (
								<div className="space-y-3">
									<Field
										name="slug"
										label="Slug"
										description="Optional. Derived from the name when left empty."
										className={FIELD_ROW}
									>
										<Input
											autoCapitalize="none"
											spellCheck={false}
											maxLength={PROVIDER_SLUG_MAX}
											placeholder={preset?.id ?? 'my-relay'}
										/>
									</Field>

									<Field
										name="protocol"
										label="Protocol"
										description="Which API the endpoint speaks. Changing it switches to that endpoint's default."
										className={FIELD_ROW}
									>
										<Segmented<ProviderProtocol>
											items={PROTOCOL_OPTIONS}

											aria-label="Protocol"
										/>
									</Field>
								</div>
							),
						},
					]}
				/>
			</Form>
		</Dialog>
	);
};

export const CreateProvider = ({ onCreated }: IPropsType) => {
	const [picking, setPicking] = useState(false);
	const [picked, setPicked] = useState<Pick | null>(null);

	return (
		<>
			<Button onClick={() => setPicking(true)}>Add provider</Button>
			<PickerDialog
				open={picking}
				onOpenChange={(open) => {
					setPicking(open);
					if (!open) setPicked(null);
				}}
				onPick={setPicked}
			>
				{picked !== null && (
					<EditorDialog
						key={picked === 'custom' ? 'custom' : picked.id}
						preset={picked === 'custom' ? null : picked}
						onOpenChange={(open) => {
							if (!open) setPicked(null);
						}}
						onCreated={() => {
							setPicked(null);
							setPicking(false);
							onCreated();
						}}
					/>
				)}
			</PickerDialog>
		</>
	);
};
