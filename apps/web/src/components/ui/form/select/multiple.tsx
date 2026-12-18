import { X } from 'lucide-react';
import { AnimatePresence, motion, useIsPresent } from 'motion/react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/display/badge';
import {
	ComboboxChip,
	ComboboxChipRemove,
	comboboxChipSize,
	ComboboxChips,
	ComboboxClear,
	ComboboxInputGroup,
	ComboboxRoot,
	ComboboxSearch,
	ComboboxValue,
} from '@/components/ui/form/combobox/parts';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import { controlMinHeight, fieldPadding, fieldShell, fieldText, shellWithin } from '@/lib/control';
import { quickSize, useSpring } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { SelectOptions } from './options';
import { SelectTail } from './tail';
import { tagOverflow } from './overflow';
import type { MultipleSelectProps } from './types';

type Size = 'sm' | 'md' | 'lg';

const chipsMinHeight: Record<Size, string> = { sm: 'min-h-6', md: 'min-h-7', lg: 'min-h-8' };
const selectedPaddingStart: Record<Size, string> = { sm: 'ps-1', md: 'ps-1.5', lg: 'ps-2' };

// Cancels the chips container's 4px flex gap while a chip collapses to zero width.
const CHIP_GAP = 4;

type ChipFrameProps = {
	size: Size;
	label: ReactNode;
	ariaLabel: string;
	removeLabel: string;
	className?: string;
	removeClassName?: string;
};

function ChipFrame({
	size,
	label,
	ariaLabel,
	removeLabel,
	className,
	removeClassName,
}: ChipFrameProps) {
	const present = useIsPresent();
	const quick = useSpring(quickSize);
	const [moving, setMoving] = useState(true);

	useEffect(() => {
		if (!present) return;

		setMoving(true);
		const timer = window.setTimeout(() => setMoving(false), 240);
		return () => window.clearTimeout(timer);
	}, [present]);

	const clipping = !present || moving;
	const labelClass = cn('min-w-0', clipping ? 'overflow-hidden whitespace-nowrap' : 'truncate');
	const closed = { width: 0, marginInlineEnd: -CHIP_GAP };
	const open = { width: 'auto', marginInlineEnd: 0 };

	return (
		<motion.div
			className="flex min-w-0 max-w-full overflow-hidden"
			initial={closed}
			animate={present ? open : closed}
			exit={closed}
			transition={quick}
			onAnimationStart={() => setMoving(true)}
			onAnimationComplete={() => setMoving(false)}
		>
			{present ? (
				<ComboboxChip size={size} aria-label={ariaLabel} className={className}>
					<span className={labelClass}>{label}</span>
					<ComboboxChipRemove aria-label={removeLabel} className={removeClassName} />
				</ComboboxChip>
			) : (
				<Badge
					aria-hidden="true"
					color="neutral"
					className={cn(
						'pointer-events-none min-w-0 max-w-full gap-0.5 rounded-(--radius-compact) px-0 py-0 pe-0.5 ps-1.5',
						comboboxChipSize[size],
						className,
					)}
				>
					<span className={labelClass}>{label}</span>
					<span className="flex size-3.5 shrink-0 items-center justify-center rounded-xs opacity-60">
						<X />
					</span>
				</Badge>
			)}
		</motion.div>
	);
}

export const MultipleSelect = <Value = string,>({
	options,
	value,
	defaultValue,
	onChange,
	ariaLabel,
	placeholder = 'Select…',
	searchable,
	empty,
	maxCount,
	maxTagCount,
	maxTagPlaceholder,
	size = 'md',
	disabled = false,
	loading = false,
	invalid = false,
	name,
	id,
	required = false,
	clearable = false,
	clearLabel = 'Clear',
	className,
	classNames,
}: MultipleSelectProps<Value>) => {
	const [held, setHeld] = useState<Value[]>(defaultValue ?? []);
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState('');
	const chosen = value === undefined ? held : value;
	const byValue = useMemo(
		() => new Map(options.map((option) => [option.value, option] as const)),
		[options],
	);
	const items = useMemo(() => options.map((option) => option.value), [options]);
	const search = searchable !== null && searchable !== false;
	const atLimit = maxCount !== undefined && chosen.length >= maxCount;
	const offered = clearable && !disabled && !required && !loading;

	const labelOf = (item: Value): ReactNode => byValue.get(item)?.label ?? String(item);

	const textOf = (item: Value): string => {
		const label = byValue.get(item)?.label;

		return typeof label === 'string' || typeof label === 'number' ? String(label) : String(item);
	};

	return (
		<ComboboxRoot<Value, true>
			multiple
			items={items}
			itemToStringLabel={textOf}
			filter={search ? undefined : null}
			inputValue={query}
			onInputValueChange={setQuery}
			value={chosen}
			onValueChange={(next, eventDetails) => {
				if (eventDetails.reason === 'item-press') setQuery('');
				if (value === undefined) setHeld(next);
				onChange?.(next);
			}}
			onOpenChange={(next, eventDetails) => {
				if (!next && eventDetails.reason === 'item-press') {
					eventDetails.cancel();

					return;
				}

				setOpen(next);
			}}
			disabled={disabled || loading}
			name={name}
			id={id}
			required={required}
		>
			<ComboboxInputGroup
				className={cn(
					fieldShell,
					shellWithin,
					'group flex cursor-text items-start gap-1',
					controlMinHeight[size],
					chosen.length > 0 ? selectedPaddingStart[size] : fieldPadding[size],
					'py-1 pe-1',
					fieldText[size],
					className,
					classNames?.group,
				)}
				aria-invalid={invalid || undefined}
				aria-busy={loading || undefined}
				data-loading={loading ? '' : undefined}
			>
				<ComboboxValue>
					{(selected: Value[]) => {
						const { shown, omitted } = tagOverflow({ values: selected, max: maxTagCount });

						return (
							<ComboboxChips
								className={cn(chipsMinHeight[size], classNames?.chips)}
								aria-label={selected.length > 0 ? ariaLabel : undefined}
							>
								<AnimatePresence initial={false}>
									{shown.map((item) => (
										<ChipFrame
											key={String(item)}
											size={size}
											label={labelOf(item)}
											ariaLabel={textOf(item)}
											removeLabel={`Remove ${textOf(item)}`}
											className={classNames?.chip}
											removeClassName={classNames?.chipRemove}
										/>
									))}
								</AnimatePresence>
								{omitted.length > 0 && (
									<Tooltip
										content={
											maxTagPlaceholder?.(omitted) ?? omitted.map((item) => textOf(item)).join(', ')
										}
									>
										<Badge
											color="neutral"
											className={cn(comboboxChipSize[size], 'rounded-(--radius-compact)')}
										>
											+{omitted.length}
										</Badge>
									</Tooltip>
								)}
								{!search && selected.length === 0 && placeholder !== undefined && (
									<span className="truncate text-muted-foreground">{placeholder}</span>
								)}
								<ComboboxSearch
									size={size}
									className={cn(
										!search && 'sr-only h-px w-px min-w-0 flex-none',
										classNames?.search,
									)}
									aria-label={ariaLabel}
									placeholder={search && selected.length === 0 ? placeholder : undefined}
								/>
							</ComboboxChips>
						);
					}}
				</ComboboxValue>
				<SelectTail
					size={size}
					open={open}
					searchable={search}
					loading={loading}
					clear={
						offered && chosen.length > 0 ? (
							<ComboboxClear className="static" aria-label={clearLabel} />
						) : undefined
					}
					className={classNames?.clear}
				/>
			</ComboboxInputGroup>
			<SelectOptions<Value>
				byValue={byValue}
				labelOf={labelOf}
				disabledOf={(option, item) =>
					option?.disabled === true || (atLimit && !chosen.includes(item))
				}
				empty={empty ?? 'No matching options.'}
				classNames={classNames}
			/>
		</ComboboxRoot>
	);
};
