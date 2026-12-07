import { useState } from 'react';
import { Input } from '@/components/ui/form/input';
import { Select, type SelectOption } from '@/components/ui/form/select';
import { formatColorValue, parseColorValue, type ColorFormat } from '../../color-format';

const formats: SelectOption<ColorFormat>[] = [
	{ value: 'hex', label: 'HEX' },
	{ value: 'rgb', label: 'RGB' },
	{ value: 'hsl', label: 'HSL' },
	{ value: 'oklch', label: 'OKLCH' },
];

const examples: Record<ColorFormat, string> = {
	hex: '#4263eb',
	rgb: 'rgb(66 99 235)',
	hsl: 'hsl(228 81% 59%)',
	oklch: 'oklch(56% 0.21 267)',
};

type ColorValueProps = {
	id: string;
	hex: string;
	format: ColorFormat;
	alpha: boolean;
	disabled: boolean;
	onFormatChange: (format: ColorFormat) => void;
	onChange: (hex: string) => void;
};

export function ColorValue({
	id,
	hex,
	format,
	alpha,
	disabled,
	onFormatChange,
	onChange,
}: ColorValueProps) {
	const [draft, setDraft] = useState<string | null>(null);
	const [invalid, setInvalid] = useState(false);

	function clearDraft() {
		setDraft(null);
		setInvalid(false);
	}

	function commitDraft(): boolean {
		if (draft === null) return true;
		const next = parseColorValue({ text: draft, alpha });
		if (next === undefined) return false;
		clearDraft();
		if (next !== hex) onChange(next);
		return true;
	}

	return (
		<div className="grid min-w-0 gap-1.5">
			<div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-1.5">
				<Select
					ariaLabel="Color format"
					options={formats}
					value={format}
					size="sm"
					disabled={disabled}
					classNames={{
						trigger: 'w-19 gap-1 px-2 text-xs',
						popup: 'motion-reduce:transition-none',
					}}
					onChange={(next) => {
						if (next === null || next === format) return;
						clearDraft();
						onFormatChange(next);
					}}
				/>
				<Input
					id={id}
					aria-label="Color value"
					dir="ltr"
					size="sm"
					value={draft ?? formatColorValue({ hex, format })}
					disabled={disabled}
					invalid={invalid}
					aria-describedby={invalid ? `${id}-error` : undefined}
					autoComplete="off"
					spellCheck={false}
					className="min-w-0"
					classNames={{ input: 'font-mono text-xs' }}
					onChange={(event) => {
						setDraft(event.target.value);
						setInvalid(false);
					}}
					onBlur={() => {
						if (disabled || !commitDraft()) clearDraft();
					}}
					onKeyDown={(event) => {
						if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
						event.preventDefault();
						setInvalid(!commitDraft());
					}}
				/>
			</div>
			{invalid && (
				<p id={`${id}-error`} role="alert" className="text-xs text-destructive">
					Enter a color such as <code className="font-mono">{examples[format]}</code>.
				</p>
			)}
		</div>
	);
}
