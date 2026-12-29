import { Input as BaseInput } from '@base-ui/react/input';
import { useRef, useState, type ComponentProps } from 'react';
import type { VariantProps } from 'tailwind-variants';
import { Clear } from '@/components/ui/form/clear';
import { clearField } from '@/components/ui/form/clear/clear-field';
import { useFieldShake } from '@/components/ui/form/field/parts';
import { ControlSpinner } from '@/components/ui/form/loading';
import type { SlotClassNames } from '@/components/types';
import { fieldText } from '@/lib/control';
import { cn } from '@/lib/utils';
import { inputVariants } from './variants';

export type InputVariant = NonNullable<VariantProps<typeof inputVariants>['variant']>;

export type InputSlots = 'root' | 'input' | 'clear';

export type InputProps = Omit<ComponentProps<typeof BaseInput>, 'className' | 'size'> &
	VariantProps<typeof inputVariants> & {
		className?: string;
		classNames?: SlotClassNames<InputSlots>;
		clearable?: boolean;
		clearLabel?: string;
		loading?: boolean;
		invalid?: boolean;
	};

type ChangeEvent = Parameters<NonNullable<InputProps['onChange']>>[0];

export function Input({
	className,
	classNames,
	variant = 'outline',
	size = 'md',
	clearable = false,
	clearLabel = 'Clear',
	loading = false,
	invalid = false,
	value,
	defaultValue,
	disabled,
	readOnly,
	autoComplete = 'off',
	onChange,
	...props
}: InputProps) {
	const root = useRef<HTMLDivElement>(null);
	useFieldShake(root);
	const [typed, setTyped] = useState(
		() => defaultValue !== undefined && String(defaultValue) !== '',
	);
	const filled = value === undefined ? typed : value !== null && String(value) !== '';
	const offered = clearable && filled && disabled !== true && readOnly !== true && !loading;

	const handleChange = (event: ChangeEvent): void => {
		if (value === undefined) setTyped(event.target.value !== '');
		onChange?.(event);
	};

	const handleClear = (): void => {
		const input = root.current?.querySelector('input');
		if (input == null) return;

		clearField(input);
		setTyped(false);
		input.focus();
	};

	return (
		<div
			ref={root}
			data-slot="input-root"
			className={cn(
				'relative',
				fieldText[size],
				'has-data-[slot=input-clear]:[&_input]:pe-8',
				'has-data-[slot=control-spinner]:[&_input]:pe-8',
				className,
				classNames?.root,
			)}
		>
			<BaseInput
				data-slot="input"
				data-variant={variant}
				data-size={size}
				value={value}
				defaultValue={defaultValue}
				disabled={disabled === true}
				readOnly={readOnly}
				autoComplete={autoComplete}
				data-loading={loading ? '' : undefined}
				aria-busy={loading || undefined}
				aria-invalid={invalid || undefined}
				onChange={handleChange}
				className={cn(
					inputVariants({ variant, size }),
					readOnly === true && 'read-only:bg-muted',
					classNames?.input,
				)}
				{...props}
			/>
			{loading ? (
				<ControlSpinner className="absolute inset-y-0 inset-e-2 text-muted-foreground" />
			) : (
				offered && (
					<Clear
						data-slot="input-clear"
						label={clearLabel}
						onClick={handleClear}
						className={cn('absolute inset-y-0 inset-e-1.5 my-auto', classNames?.clear)}
					/>
				)
			)}
		</div>
	);
}
