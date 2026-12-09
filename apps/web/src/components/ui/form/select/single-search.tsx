import { useMemo, useState, type ReactNode } from 'react';
import {
	ComboboxClear,
	ComboboxInputGroup,
	ComboboxRoot,
	ComboboxSearch,
} from '@/components/ui/form/combobox/parts';
import { controlHeight, fieldShell, fieldText } from '@/lib/control';
import { cn } from '@/lib/utils';
import { SelectOptions } from './options';
import { SelectTail } from './tail';
import type { SingleSelectProps } from './types';

type Size = 'sm' | 'md' | 'lg';

const padding: Record<Size, string> = {
	sm: 'ps-2.5 pe-1',
	md: 'ps-3 pe-1',
	lg: 'ps-3.5 pe-1',
};

export const SearchableSingle = <Value = string,>({
	options,
	value,
	defaultValue,
	onChange,
	ariaLabel,
	placeholder,
	size = 'md',
	disabled = false,
	loading = false,
	invalid = false,
	name,
	id,
	required = false,
	clearable = false,
	clearLabel = 'Clear',
	empty,
	className,
	classNames,
}: SingleSelectProps<Value>) => {
	const [held, setHeld] = useState<Value | null>(defaultValue ?? null);
	const [open, setOpen] = useState(false);
	const chosen = value === undefined ? held : value;
	const byValue = useMemo(
		() => new Map(options.map((option) => [option.value, option] as const)),
		[options],
	);
	const items = useMemo(() => options.map((option) => option.value), [options]);
	const offered = clearable && !disabled && !required && !loading;

	const choose = (next: Value | null): void => {
		if (value === undefined) setHeld(next);
		onChange?.(next);
	};

	const labelOf = (item: Value): ReactNode => byValue.get(item)?.label ?? String(item);

	const textOf = (item: Value): string => {
		const label = byValue.get(item)?.label;

		return typeof label === 'string' || typeof label === 'number' ? String(label) : String(item);
	};

	return (
		<ComboboxRoot<Value, false>
			items={items}
			itemToStringLabel={textOf}
			value={chosen}
			onValueChange={choose}
			onOpenChange={setOpen}
			disabled={disabled || loading}
			name={name}
			id={id}
			required={required}
		>
			<ComboboxInputGroup
				className={cn(
					fieldShell(),
					'group flex cursor-text items-center gap-1',
					'has-[:focus-visible]:border-(--shell-focus)',
					controlHeight[size],
					padding[size],
					fieldText[size],
					className,
					classNames?.group,
				)}
				aria-invalid={invalid || undefined}
				aria-busy={loading || undefined}
				data-loading={loading ? '' : undefined}
			>
				<ComboboxSearch
					size={size}
					className={cn(controlHeight[size], classNames?.search)}
					aria-label={ariaLabel}
					placeholder={placeholder}
				/>
				<SelectTail
					size={size}
					open={open}
					loading={loading}
					clear={
						offered && chosen !== null ? (
							<ComboboxClear className="static" aria-label={clearLabel} />
						) : undefined
					}
					className={classNames?.clear}
				/>
			</ComboboxInputGroup>
			<SelectOptions<Value>
				byValue={byValue}
				labelOf={labelOf}
				disabledOf={(option) => option?.disabled === true}
				empty={empty ?? 'No matching options.'}
				classNames={classNames}
			/>
		</ComboboxRoot>
	);
};
