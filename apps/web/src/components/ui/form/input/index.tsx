import { Input as BaseInput } from '@base-ui/react/input';
import { Eye, EyeOff, X } from 'lucide-react';
import { useRef, useState, type ComponentProps, type ReactNode } from 'react';
import type { VariantProps } from 'tailwind-variants';
import { Button } from '@/components/ui/form/button';
import { clearField } from '@/components/ui/form/clear-field';
import { useFieldShake } from '@/components/ui/form/field/parts';
import { ControlSpinner } from '@/components/ui/form/loading';
import type { SlotClassNames } from '@/components/types';
import { fieldText, iconSlot } from '@/lib/control';
import { cn } from '@/lib/utils';
import { inputVariants } from './variants';

export type InputVariant = NonNullable<VariantProps<typeof inputVariants>['variant']>;

export type InputSlots = 'root' | 'input' | 'icon' | 'clear' | 'reveal';

export type InputProps = Omit<ComponentProps<typeof BaseInput>, 'className' | 'size'> &
	VariantProps<typeof inputVariants> & {
		className?: string;
		classNames?: SlotClassNames<InputSlots>;
		icon?: ReactNode;
		clearable?: boolean;
		clearLabel?: string;
		revealable?: boolean;
		loading?: boolean;
		invalid?: boolean;
	};

type ChangeEvent = Parameters<NonNullable<InputProps['onChange']>>[0];

const iconInset = {
	sm: 'inset-s-2.5',
	md: 'inset-s-3',
	lg: 'inset-s-3.5',
} as const;

const iconPadding = {
	sm: 'ps-8',
	md: 'ps-9',
	lg: 'ps-10',
} as const;

export function Input({
	className,
	classNames,
	variant = 'outline',
	size = 'md',
	icon,
	clearable = false,
	clearLabel = 'Clear',
	revealable = true,
	loading = false,
	invalid = false,
	type = 'text',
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
	const [revealed, setRevealed] = useState(false);
	const filled = value === undefined ? typed : value !== null && String(value) !== '';
	const offered = clearable && filled && disabled !== true && readOnly !== true && !loading;
	const reveal =
		type === 'password' && revealable && disabled !== true && readOnly !== true && !loading;
	const visible = reveal && revealed;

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

	const start = icon ? iconPadding[size] : '';
	const end = offered && reveal ? 'pe-16' : reveal ? 'pe-9' : offered || loading ? 'pe-8' : '';

	return (
		<div ref={root} data-slot="input-root" className={cn('relative', fieldText[size], className)}>
			<BaseInput
				data-slot="input"
				data-variant={variant}
				data-size={size}
				type={visible ? 'text' : type}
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
					start,
					end,
					readOnly === true && 'read-only:bg-muted',
					classNames?.input,
				)}
				{...props}
			/>
			{icon && (
				<span
					data-slot="input-icon"
					aria-hidden
					className={cn(
						'pointer-events-none absolute inset-y-0 flex items-center text-muted-foreground',
						iconInset[size],
						iconSlot,
						classNames?.icon,
					)}
				>
					{icon}
				</span>
			)}
			{loading ? (
				<ControlSpinner className="absolute inset-y-0 inset-e-2 text-muted-foreground" />
			) : (
				<>
					{offered && (
						<Button
							data-slot="input-clear"
							variant="ghost"
							color="muted"
							size="2xs"
							pressable={false}
							icon={<X />}
							aria-label={clearLabel}
							onClick={handleClear}
							className={cn(
								'absolute inset-y-0 my-auto',
								reveal ? 'inset-e-10' : 'inset-e-1.5',
								classNames?.clear,
							)}
						/>
					)}
					{reveal && (
						<Button
							data-slot="input-reveal"
							variant="ghost"
							color="muted"
							size="2xs"
							pressable={false}
							icon={visible ? <EyeOff /> : <Eye />}
							aria-label={visible ? 'Hide password' : 'Show password'}
							aria-pressed={visible}
							className={cn('absolute inset-y-0 inset-e-1.5 my-auto', classNames?.reveal)}
							onClick={() => setRevealed((current) => !current)}
						/>
					)}
				</>
			)}
		</div>
	);
}
