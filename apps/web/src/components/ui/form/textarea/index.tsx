import { Field } from '@base-ui/react/field';
import { X } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type ComponentProps } from 'react';
import type { VariantProps } from 'tailwind-variants';
import { Button } from '@/components/ui/form/button';
import { clearField } from '@/components/ui/form/clear-field';
import { useFieldShake } from '@/components/ui/form/field/parts';
import { ControlSpinner } from '@/components/ui/form/loading';
import type { SlotClassNames } from '@/components/types';
import { fieldText } from '@/lib/control';
import { cn } from '@/lib/utils';
import { textareaVariants } from './variants';

export type TextareaSlots = 'root' | 'textarea' | 'clear';

export type TextareaProps = Omit<ComponentProps<'textarea'>, 'className'> &
	VariantProps<typeof textareaVariants> & {
		className?: string;
		classNames?: SlotClassNames<TextareaSlots>;
		clearable?: boolean;
		clearLabel?: string;
		loading?: boolean;
	};

export function Textarea({
	className,
	classNames,
	size = 'md',
	clearable = false,
	clearLabel = 'Clear',
	loading = false,
	value,
	defaultValue,
	disabled,
	readOnly,
	onChange,
	...props
}: TextareaProps) {
	const root = useRef<HTMLDivElement>(null);
	useFieldShake(root);
	const [typed, setTyped] = useState(
		() => defaultValue !== undefined && String(defaultValue) !== '',
	);
	const filled = value === undefined ? typed : value !== null && String(value) !== '';
	const offered = clearable && filled && disabled !== true && readOnly !== true && !loading;

	const handleChange = (event: ChangeEvent<HTMLTextAreaElement>): void => {
		if (value === undefined) setTyped(event.target.value !== '');
		onChange?.(event);
	};

	const handleClear = (): void => {
		const field = root.current?.querySelector('textarea');
		if (field == null) return;

		clearField(field);
		setTyped(false);
		field.focus();
	};

	return (
		<div
			ref={root}
			data-slot="textarea-root"
			className={cn(
				'relative',
				fieldText[size],
				'has-data-[slot=textarea-clear]:[&_textarea]:pe-8',
				'has-data-[slot=control-spinner]:[&_textarea]:pe-8',
				className,
				classNames?.root,
			)}
		>
			<Field.Control
				render={
					<textarea
						data-slot="textarea"
						data-size={size}
						value={value}
						defaultValue={defaultValue}
						disabled={disabled === true || loading}
						readOnly={readOnly}
						data-loading={loading ? '' : undefined}
						aria-busy={loading || undefined}
						onChange={handleChange}
						className={cn(textareaVariants({ size }), classNames?.textarea)}
						{...props}
					/>
				}
			/>
			{loading ? (
				<ControlSpinner className="absolute top-2 inset-e-2 text-muted-foreground" />
			) : (
				offered && (
					<Button
						data-slot="textarea-clear"
						variant="ghost"
						color="muted"
						size="2xs"
						pressable={false}
						icon={<X />}
						aria-label={clearLabel}
						onClick={handleClear}
						className={cn('absolute top-1.5 inset-e-1.5', classNames?.clear)}
					/>
				)
			)}
		</div>
	);
}
