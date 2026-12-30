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
import { useState } from 'react';
import { providerApi } from '@/api';
import {
	BrandIcon,
	Button,
	Dialog,
	Field,
	Form,
	Input,
	Segmented,
	Tabs,
	Tooltip,
	useChanged,
	useForm,
	useWatch,
} from '@/components';
import { useHttp } from '@/hooks';
import { toApiError, toastError, toastSuccess } from '@/lib';
import { DIALOG_FRAME, FIELD_ROW } from '../form';
import { hostOf } from '../preset';
import { PROTOCOL_OPTIONS } from '../protocol';
import { ProviderModelPicker } from './model';

type IPropsType = {
	provider?: Provider;
	preset: ProviderPreset | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onClosed?: () => void;
	onSaved: (provider: Provider) => void;
};

const fetchSummary = ({
	previous,
	next,
}: {
	previous: ProviderModelCandidate[] | null;
	next: ProviderModelCandidate[];
}): string => {
	const count = `${next.length} ${next.length === 1 ? 'model' : 'models'}`;
	if (previous === null) return `Fetched ${count}`;

	const before = new Set(previous.map((model) => model.id));
	const after = new Set(next.map((model) => model.id));
	const added = [...after].filter((id) => !before.has(id)).length;
	const removed = [...before].filter((id) => !after.has(id)).length;
	const parts = [count];

	if (added === 0 && removed === 0) parts.push('same as last time');
	else {
		if (added > 0) parts.push(`${added} new`);
		if (removed > 0) parts.push(`${removed} fewer`);
	}

	return `Fetched ${parts.join(' · ')}`;
};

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

	const [testing, setTesting] = useState(false);
	const [tested, setTested] = useState<Record<string, { ok: boolean; message?: string }>>({});
	const [fetching, setFetching] = useState(false);
	const [catalog, setCatalog] = useState<ProviderModelCandidate[] | null>(
		editing && provider.catalog.length > 0 ? provider.catalog : null,
	);
	const initialIds = editing ? provider.models.map((model) => model.modelId) : [];
	const [picked, setPicked] = useState<string[]>(initialIds);
	const pickedChanged =
		picked.length !== initialIds.length || picked.some((id, index) => id !== initialIds[index]);
	const changed = formChanged || pickedChanged;

	const initial = editing
		? {
				name: provider.name,
				slug: provider.slug,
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
		onSuccess: (saved) => {
			onOpenChange(false);
			onSaved(saved);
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
			toastError('Enter an endpoint first');
			return;
		}
		if (picked.length === 0) {
			toastError('Pick a model first');
			return;
		}

		setTesting(true);
		try {
			const result = editing
				? await providerApi.testFor({ id: provider.id, input: { ...input, models: picked } })
				: await providerApi.test({ ...input, models: picked });
			setTested(Object.fromEntries(result.results.map((item) => [item.modelId, item])));
			const bad = result.results.filter((item) => !item.ok);
			const first = bad[0];
			if (first === undefined) toastSuccess(`All ${result.results.length} models answered`);
			else
				toastError(
					`${bad.length} of ${result.results.length} models didn't answer; ${first.modelId}: ${first.message ?? 'failed'}`,
				);
		} catch (cause) {
			setTested({});
			toastError(toApiError(cause).message);
		} finally {
			setTesting(false);
		}
	};

	const fetchModels = async (): Promise<void> => {
		const input = probeInput();
		if (input === null) {
			toastError('Enter an endpoint first');
			return;
		}

		setFetching(true);
		setTested({});
		try {
			const result = editing
				? await providerApi.modelsFor({ id: provider.id, input })
				: await providerApi.models(input);
			if (editing) {
				const saved = await providerApi.update({
					id: provider.id,
					input: { catalog: result.models },
				});
				onSaved(saved);
			}

			toastSuccess(fetchSummary({ previous: catalog, next: result.models }));
			if (catalog !== null) {
				const previousIds = new Set(catalog.map((model) => model.id));
				const nextIds = new Set(result.models.map((model) => model.id));
				setPicked((current) => current.filter((id) => !previousIds.has(id) || nextIds.has(id)));
			}
			setCatalog(result.models);
		} catch (cause) {
			toastError(toApiError(cause).message);
		} finally {
			setFetching(false);
		}
	};

	const submit = async (values: CreateProviderInput | UpdateProviderInput): Promise<boolean> => {
		if (editing && !changed) return false;

		const nextProtocol = values.protocol ?? defaultProtocol;
		const byId = new Map((catalog ?? []).map((model) => [model.id, model]));
		const pickedModels = picked.map((id) => {
			const name = byId.get(id)?.name;
			return name === undefined ? { modelId: id } : { modelId: id, name };
		});

		if (editing) {
			const input: UpdateProviderInput = {
				...(values as UpdateProviderInput),
				...(provider.baseUrl !== null && values.baseUrl === undefined ? { baseUrl: null } : {}),
				...(pickedChanged ? { models: pickedModels } : {}),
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
			className="w-[42rem] max-w-[calc(100dvw-2rem)]"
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
										description="Pick from the vendor's list, or type a model ID the list doesn't have."
										className={FIELD_ROW}
									>
										<ProviderModelPicker
											catalog={catalog}
											picked={picked}
											onPickedChange={setPicked}
											tested={tested}
											fetching={fetching}
											testing={testing}
											onFetch={fetchModels}
											onTest={testModels}
										/>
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
										description={
											editing
												? 'The slug is set when the provider is created.'
												: 'Optional. Derived from the name when left empty.'
										}
										className={FIELD_ROW}
									>
										<Input
											autoCapitalize="none"
											spellCheck={false}
											maxLength={PROVIDER_SLUG_MAX}
											placeholder={preset?.id ?? 'my-relay'}
											disabled={editing}
										/>
									</Field>

									<Field
										name="protocol"
										label="Protocol"
										description="Which API the endpoint speaks. Changing it switches to that endpoint's default."
										className={FIELD_ROW}
									>
										<Segmented<ProviderProtocol> block items={PROTOCOL_OPTIONS} aria-label="Protocol" />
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
