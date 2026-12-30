import {
	allows,
	providerPresetEndpoint,
	providerPresetOf,
	type ListProvidersQuery,
	type Provider,
} from '@lumo/shared';
import { ChevronRight, Search } from 'lucide-react';
import { useState } from 'react';
import { providerApi } from '@/api';
import {
	Badge,
	BrandIcon,
	Button,
	Field,
	Form,
	Input,
	List,
	Switch,
	Tooltip,
	type ListState,
} from '@/components';
import { useListSelection, type UseQueryResult } from '@/hooks';
import { caret, cn, toastError, toastSuccess, toApiError } from '@/lib';
import { Can, useAccess } from '@/providers';
import { EditProvider } from '../edit';
import { hostOf } from '../common/preset';

type IPropsType = {
	list: UseQueryResult<Provider, ListProvidersQuery>;
};

const presetOf = (provider: Provider) => providerPresetOf({ vendor: provider.vendor });

const endpointOf = (provider: Provider): string | undefined => {
	const preset = presetOf(provider);
	return (
		provider.baseUrl ??
		providerPresetEndpoint({ preset: preset ?? null, protocol: provider.protocol })
	);
};

const availableOf = (provider: Provider): boolean => {
	const preset = presetOf(provider);
	return (
		endpointOf(provider) !== undefined && (provider.apiKeyHint !== null || preset?.noKey === true)
	);
};

const stateOf = ({
	list,
	items,
}: {
	list: UseQueryResult<Provider, ListProvidersQuery>;
	items: Provider[];
}): ListState<Provider> => ({
	items,
	page: list.page,
	wait: list.wait,
	error: list.error,
	reload: list.reload,
	narrowed: list.narrowed,
	clearFilters: list.clearFilters,
});

const ProviderItem = ({
	provider,
	busy,
	onToggle,
}: {
	provider: Provider;
	busy: boolean;
	onToggle: (input: { provider: Provider; enabled: boolean }) => void;
}) => {
	const preset = presetOf(provider);
	const available = availableOf(provider);

	return (
		<div className="flex min-w-0 items-center gap-3">
			<div className="grid size-10 shrink-0 place-items-center rounded-xl border border-border/70 bg-background shadow-sm">
				<BrandIcon name={preset?.icon ?? 'generic'} className="size-6 text-muted-foreground" />
			</div>
			<div className="min-w-0 flex-1">
				<div className="flex min-w-0 items-center gap-2">
					<span className="truncate font-medium">{provider.name}</span>
					{!provider.enabled && (
						<Badge variant="soft" color="neutral">
							Switched off
						</Badge>
					)}
				</div>
				<div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
					<span className="truncate font-mono">
						{hostOf(endpointOf(provider)) ?? 'Default endpoint'}
					</span>
					<span aria-hidden="true">·</span>
					<span className="shrink-0">
						{provider.modelCount} {provider.modelCount === 1 ? 'model' : 'models'}
					</span>
				</div>
			</div>
			<Tooltip
				content={
					available ? 'Available · ready to use' : 'Unavailable · needs an endpoint and an API key'
				}
			>
				<Badge
					variant="ghost"
					color="neutral"
					size="sm"
					mono={provider.apiKeyHint !== null}
					className="w-32 min-w-0"
					aria-label={available ? 'Available' : 'Unavailable'}
				>
					<span
						aria-hidden="true"
						className={cn(
							'size-1.5 shrink-0 rounded-full',
							available ? 'bg-success' : 'bg-warning',
						)}
					/>
					<span className="min-w-0 truncate text-muted-foreground">
						{provider.apiKeyHint ?? 'No key'}
					</span>
				</Badge>
			</Tooltip>
			<span className="inline-flex" onClick={(event) => event.stopPropagation()}>
				<Can access={{ permission: 'provider:update' }}>
					<Switch
						value={provider.enabled}
						loading={busy}
						aria-label={
							provider.enabled ? `Switch off ${provider.name}` : `Switch on ${provider.name}`
						}
						onChange={(enabled) => onToggle({ provider, enabled })}
					/>
				</Can>
			</span>
		</div>
	);
};

export const ProviderList = ({ list }: IPropsType) => {
	const [pendingId, setPendingId] = useState<string | null>(null);
	const [offOpen, setOffOpen] = useState(false);
	const editing = useListSelection({ list });
	const grant = useAccess();
	const canEdit = allows({ condition: { permission: 'provider:update' }, grant });

	const search = typeof list.filters.search === 'string' ? list.filters.search.trim() : '';
	const searching = search !== '';
	const onItems = list.items.filter((item) => item.enabled);
	const offItems = list.items.filter((item) => !item.enabled);
	const showOff = offOpen || searching;

	const toggle = async ({
		provider,
		enabled,
	}: {
		provider: Provider;
		enabled: boolean;
	}): Promise<void> => {
		setPendingId(provider.id);
		try {
			await providerApi.update({ id: provider.id, input: { enabled } });
			list.reload();
			toastSuccess(enabled ? `${provider.name} switched on` : `${provider.name} switched off`);
		} catch (cause) {
			toastError(toApiError(cause).message);
		} finally {
			setPendingId(null);
		}
	};

	const renderItem = ({ item }: { item: Provider }) => (
		<ProviderItem
			provider={item}
			busy={pendingId === item.id}
			onToggle={(input) => {
				void toggle(input);
			}}
		/>
	);

	const select = canEdit ? (provider: Provider) => editing.select(provider) : undefined;

	return (
		<>
			<Form form={list.form} initial={list.opened} onChange={list.write} settle={300}>
				<Field name="search">
					<Input
						icon={<Search />}
						placeholder="Search name or slug"
						aria-label="Search providers"
						clearable
					/>
				</Field>

				<List
					variant="outlined"
					list={stateOf({ list, items: onItems })}
					classNames={{ viewport: 'p-0' }}
					rowKey={(provider) => provider.id}
					rowLabel={(provider) => provider.name}
					onSelect={select}
					rowHeight={64}
					empty={
						<p>
							{searching
								? `No provider matches “${search}”.`
								: offItems.length > 0
									? 'No switched-on providers.'
									: 'No providers yet.'}
						</p>
					}
					itemRender={renderItem}
				/>

				{offItems.length > 0 && (
					<section className="space-y-2">
						<Button
							variant="ghost"
							size="sm"
							icon={
								<ChevronRight aria-hidden="true" className={cn(caret, showOff && 'rotate-90')} />
							}
							aria-expanded={showOff}
							onClick={() => setOffOpen((open) => !open)}
						>
							Switched off
							<span className="text-muted-foreground">{offItems.length}</span>
						</Button>
						{showOff && (
							<List
								variant="outlined"
								list={stateOf({ list, items: offItems })}
								classNames={{ viewport: 'p-0' }}
								rowKey={(provider) => provider.id}
								rowLabel={(provider) => provider.name}
								onSelect={select}
								rowHeight={64}
								itemRender={renderItem}
							/>
						)}
					</section>
				)}
			</Form>

			{editing.item !== null && (
				<EditProvider provider={editing.item} closePanel={editing.clear} onSaved={editing.save} />
			)}
		</>
	);
};
