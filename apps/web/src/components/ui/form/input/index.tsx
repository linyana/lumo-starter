import { Input as BaseInput } from '@base-ui/react/input';
import { useRef, useState, type ComponentProps } from 'react';
import { tv, type VariantProps } from 'tailwind-variants';
import { Clear, clearField } from '@/components/ui/form/clear';
import { useFieldShake } from '@/components/ui/form/field/parts';
import { ControlSpinner } from '@/components/ui/form/loading';
import type { SlotClassNames } from '@/components/types';
import { controlHeight, fieldPadding, fieldText, shellEdge, shellFocus } from '@/lib/control';
import { cn } from '@/lib/utils';

export const inputVariants = tv({
	base: [
		'w-full min-w-0 text-foreground placeholder:text-muted-foreground',
		'transition-[color,background-color,border-color,box-shadow] duration-(--duration-state)',
		'disabled:cursor-not-allowed disabled:opacity-50',
		'data-disabled:cursor-not-allowed data-disabled:opacity-50',
		'data-loading:cursor-progress',
		'data-loading:disabled:opacity-100 data-loading:data-disabled:opacity-100',
		'file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground',
	],
	variants: {
		variant: {
			outline: cn(
				'rounded-md border border-input bg-background dark:border-border dark:bg-card',
				shellEdge,
			),
			filled: cn(
				'rounded-md border border-transparent bg-(--input-fill) focus-visible:bg-background',
				'hover:not-focus-visible:not-data-popup-open:not-data-pressed:not-disabled:not-data-disabled:bg-(--input-fill-hover)',
				'data-popup-open:bg-(--input-fill-hover)',
				shellFocus,
			),
			soft: cn('rounded-md border border-transparent bg-muted dark:bg-secondary', shellEdge),
			ghost: cn('rounded-md border border-transparent bg-transparent', shellFocus),
			underline: cn(
				'rounded-none border-x-0 border-t-0 border-b border-input bg-transparent dark:border-border',
				'[--shell-hover:var(--input-strong)]',
				'hover:not-focus-visible:not-data-popup-open:not-data-pressed:not-disabled:not-data-disabled:border-b-(--shell-hover)',
				'focus-visible:border-b-(--ring) focus-visible:outline-none',
				'data-popup-open:border-b-(--ring)',
				'data-pressed:border-b-(--ring)',
				'failed:border-b-destructive',
				'failed:focus-visible:border-b-destructive',
			),
		},
		size: {
			sm: `${controlHeight.sm} ${fieldPadding.sm}`,
			md: `${controlHeight.md} ${fieldPadding.md}`,
			lg: `${controlHeight.lg} ${fieldPadding.lg}`,
		},
	},
	defaultVariants: {
		variant: 'outline',
		size: 'md',
	},
});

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
