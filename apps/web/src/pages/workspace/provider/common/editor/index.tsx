import {
	createProviderSchema,
	PROVIDER_API_KEY_MAX,
	PROVIDER_BASE_URL_MAX,
	PROVIDER_SLUG_MAX,
	providerPresetEndpoint,
	providerPresetProtocol,
	updateProviderSchema,
	type CreateProviderInput,
	type Provider,
	type ProviderModelCandidate,
	type ProviderPreset,
	type ProviderProbeInput,
	type ProviderProtocol,
	type UpdateProviderInput,
} from '@lumo/shared';
import { Check, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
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
	Tooltip,
	useChanged,
	useForm,
	useWatch,
} from '@/components';
import { useHttp } from '@/hooks';
import { toApiError } from '@/lib';
import { DIALOG_FRAME, FIELD_ROW } from '../form';
import { hostOf } from '../preset';
import { PROTOCOL_OPTIONS } from '../protocol';

type IPropsType = {
	provider?: Provider;
	preset: ProviderPreset | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onClosed?: () => void;
	onSaved: () => void;
};

type ProbeNote = { ok: boolean; message: string } | null;

const parseModelIds = (text: string): string[] => [
	...new Set(
		text
			.split(/[,\n]/)
			.map((id) => id.trim())
			.filter((id) => id !== ''),
	),
];

export const ProviderEditor = ({
	provider,
	preset,
	open,
	onOpenChange,
	onClosed,
	onSaved,
}: IPropsType) => {
	const editing = provider !== undefined;
	const form = useForm();
	const formChanged = useChanged({ form });
	const defaultProtocol = editing
		? provider.protocol
		: preset === null
			? 'chat'
			: providerPresetProtocol(preset);
	const protocol = useWatch<ProviderProtocol>({ form, name: 'protocol' }) ?? defaultProtocol;
	const placeholder =
		providerPresetEndpoint({ preset, protocol }) ??
		(protocol === 'anthropic' ? 'https://api.anthropic.com' : 'https://api.openai.com/v1');

	const [testNote, setTestNote] = useState<ProbeNote>(null);
	const [testing, setTesting] = useState(false);
	const [tested, setTested] = useState<Record<string, { ok: boolean; message?: string }>>({});
	const [fetching, setFetching] = useState(false);
	const [modelsError, setModelsError] = useState<string | null>(null);
	const [catalog, setCatalog] = useState<ProviderModelCandidate[] | null>(
		editing && provider.catalog.length > 0 ? provider.catalog : null,
	);
	const initialModelText = editing ? provider.models.map((model) => model.modelId).join(', ') : '';
	const [modelText, setModelText] = useState(initialModelText);
	const [filter, setFilter] = useState('');
	const modelIds = parseModelIds(modelText);
	const changed = formChanged || modelText !== initialModelText;

	const initial = editing
		? {
				name: provider.name,
				protocol: provider.protocol,
				...(provider.baseUrl === null ? {} : { baseUrl: provider.baseUrl }),
			}
		: {
				name: preset?.name ?? '',
				...(preset === null ? {} : { vendor: preset.id }),
				protocol: defaultProtocol,
				enabled: true,
			};

	const endpoint = (input: CreateProviderInput | UpdateProviderInput): Promise<Provider> =>
		provider === undefined
			? providerApi.create(input as CreateProviderInput)
			: providerApi.update({ id: provider.id, input: input as UpdateProviderInput });

	const { loading: saving, fetchData } = useHttp({
		form,
		endpoint,
		successMessage: editing ? 'Provider updated' : 'Provider added',
		onSuccess: () => {
			onOpenChange(false);
			onSaved();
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
			const result = editing
				? await providerApi.testFor({ id: provider.id, input: { ...input, models: modelIds } })
				: await providerApi.test({ ...input, models: modelIds });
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
		setCatalog(null);
		setTested({});
		try {
			const result = editing
				? await providerApi.modelsFor({ id: provider.id, input })
				: await providerApi.models(input);
			if (editing) {
				await providerApi.update({ id: provider.id, input: { catalog: result.models } });
				onSaved();
			}
			setCatalog(result.models);
			setFilter('');
		} catch (cause) {
			setModelsError(toApiError(cause).message);
		} finally {
			setFetching(false);
		}
	};

	const filtered = (catalog ?? []).filter((model) => {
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

	const submit = async (values: CreateProviderInput | UpdateProviderInput): Promise<boolean> => {
		if (editing && !changed) return false;

		const nextProtocol = values.protocol ?? defaultProtocol;
		const byId = new Map((catalog ?? []).map((model) => [model.id, model]));
		const pickedModels = modelIds.map((id) => {
			const name = byId.get(id)?.name;
			return name === undefined ? { modelId: id } : { modelId: id, name };
		});

		if (editing) {
			const input: UpdateProviderInput = {
				...(values as UpdateProviderInput),
				...(provider.baseUrl !== null && values.baseUrl === undefined ? { baseUrl: null } : {}),
				...(modelText === initialModelText ? {} : { models: pickedModels }),
			};
			const result = await fetchData(input);
			return result?.ok === true;
		}

		const baseUrl = values.baseUrl ?? providerPresetEndpoint({ preset, protocol: nextProtocol });
		const result = await fetchData({
			...(values as CreateProviderInput),
			...(baseUrl === undefined ? {} : { baseUrl }),
			models: pickedModels,
			...(catalog === null ? {} : { catalog }),
		});
		return result?.ok === true;
	};

	return (
		<Dialog
			open={open}
			onOpenChange={onOpenChange}
			onClosed={onClosed}
			title={
				<span className="flex items-center gap-2">
					<BrandIcon name={preset?.icon ?? 'generic'} className="size-5" />
					{provider?.name ?? preset?.name ?? 'Custom provider'}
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
					{editing ? (
						<Tooltip content="Nothing has changed yet." disabled={changed}>
							<Button
								disabled={!changed}
								focusableWhenDisabled={!changed}
								loading={saving}
								onClick={form.submit}
							>
								Save
							</Button>
						</Tooltip>
					) : (
						<Button loading={saving} onClick={form.submit}>
							Add provider
						</Button>
					)}
				</>
			}
		>
			<Form
				form={form}
				schema={editing ? updateProviderSchema : createProviderSchema}
				initial={initial}
				onSubmit={submit}
			>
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
												{editing
													? 'Leave empty to keep the stored key.'
													: preset?.noKey === true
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
												editing
													? (provider.apiKeyHint ?? 'Paste a new key to replace it')
													: (preset?.keyHint ??
														(preset?.noKey === true ? 'Optional' : 'Paste the API key'))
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
												<Button variant="outline" loading={fetching} onClick={fetchModels}>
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

											{catalog !== null && catalog.length === 0 && (
												<p className="text-xs text-muted-foreground">
													The vendor listed no models. Check the endpoint and protocol, or add
													models later.
												</p>
											)}

											{catalog !== null && catalog.length > 0 && (
												<div className="space-y-2">
													<div className="flex flex-wrap items-center gap-2">
														<Input
															value={filter}
															onChange={(event) => setFilter(event.target.value)}
															placeholder={`Filter ${catalog.length} models`}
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
									{!editing && (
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
									)}

									<Field
										name="protocol"
										label="Protocol"
										description="Which API the endpoint speaks. Changing it switches to that endpoint's default."
										className={FIELD_ROW}
									>
										<Segmented<ProviderProtocol> items={PROTOCOL_OPTIONS} aria-label="Protocol" />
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
