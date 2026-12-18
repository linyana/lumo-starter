import { useId, useRef } from 'react';
import { useFieldShake } from '@/components/ui/form/field/parts';
import { ControlSpinner } from '@/components/ui/form/loading';
import { cn } from '@/lib/utils';
import { CheckboxIndicator, CheckboxRoot } from './parts';
import type { CheckboxProps } from './types';

export const Checkbox = ({
	label,
	id,
	value,
	defaultValue,
	loading = false,
	onChange,
	className,
	classNames,
	...props
}: CheckboxProps) => {
	const generated = useId();
	const inputId = id ?? generated;
	const box = useRef<HTMLElement | null>(null);
	useFieldShake(box);
	const blocked = props.disabled === true || loading;

	return (
		<div className={cn('flex items-center gap-2', className, classNames?.root)}>
			<CheckboxRoot
				ref={box}
				id={inputId}
				checked={value}
				defaultChecked={defaultValue}
				onCheckedChange={onChange}
				{...props}
				disabled={props.disabled === true || loading}
				data-loading={loading ? '' : undefined}
				aria-busy={loading || undefined}
				className={classNames?.box}
			>
				{loading ? (
					<ControlSpinner size="0.75em" />
				) : (
					<CheckboxIndicator className={classNames?.indicator} />
				)}
			</CheckboxRoot>
			{label !== undefined && (
				<label
					htmlFor={inputId}
					className={cn('cursor-pointer text-sm select-none', classNames?.label)}
					onClick={(event) => {
						// The real control is a visually hidden input, which browsers do not reliably
						// activate from a label click. Drive the visible box instead, and stop the
						// native forwarding so the toggle never happens twice.
						event.preventDefault();
						if (!blocked) box.current?.click();
					}}
				>
					{label}
				</label>
			)}
		</div>
	);
};
