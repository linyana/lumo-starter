import { useState } from 'react';
import { ControlSpinner } from '@/components/ui/form/loading';
import { cn } from '@/lib/utils';
import {
	SelectClear,
	SelectIcon,
	SelectItem,
	SelectItemText,
	SelectList,
	SelectPopup,
	SelectPortal,
	SelectPositioner,
	SelectRoot,
	SelectTrigger,
	SelectTriggerGroup,
	SelectValue,
} from './parts';
import type { SingleSelectProps } from './types';

export const SingleSelect = <Value = string,>({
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
	const chosen = value === undefined ? held : value;
	const nothing = options.length === 0;
	const offered = clearable && chosen !== null && !disabled && !required && !loading;

	const choose = (next: Value | null): void => {
		if (value === undefined) setHeld(next);
		onChange?.(next);
	};

	return (
		<SelectRoot
			items={options}
			value={chosen}
			onValueChange={choose}
			disabled={disabled || loading}
			name={name}
			id={id}
			required={required}
		>
			<SelectTriggerGroup className={cn(className, classNames?.group)}>
				<SelectTrigger
					size={size}
					className={classNames?.trigger}
					aria-label={ariaLabel}
					aria-busy={loading || undefined}
					aria-invalid={invalid || undefined}
					data-loading={loading ? '' : undefined}
				>
					<SelectValue placeholder={placeholder} className={classNames?.value} />
					{loading ? <ControlSpinner className="text-muted-foreground" /> : <SelectIcon />}
				</SelectTrigger>
				{offered && (
					<SelectClear
						aria-label={clearLabel}
						onClick={() => choose(null)}
						className={classNames?.clear}
					/>
				)}
			</SelectTriggerGroup>
			<SelectPortal>
				<SelectPositioner>
					<SelectPopup className={classNames?.popup}>
						{nothing && (
							<div
								role="status"
								className={cn(
									'px-4 py-6 text-center text-sm text-muted-foreground',
									classNames?.empty,
								)}
							>
								{empty ?? 'No options.'}
							</div>
						)}
						<SelectList className={classNames?.list}>
							{options.map((option) => (
								<SelectItem
									key={String(option.value)}
									value={option.value}
									disabled={option.disabled}
									className={cn(classNames?.item, option.className)}
								>
									<SelectItemText>{option.label}</SelectItemText>
								</SelectItem>
							))}
						</SelectList>
					</SelectPopup>
				</SelectPositioner>
			</SelectPortal>
		</SelectRoot>
	);
};
