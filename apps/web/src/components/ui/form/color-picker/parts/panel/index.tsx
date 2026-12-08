import { Field } from '@base-ui/react/field';
import { Check } from 'lucide-react';
import { useId } from 'react';
import { cn } from '@/lib/utils';
import { fromHex, normalizeHex, type Hsva } from '../../color';
import type { ColorFormat } from '../../color-format';
import { ColorTrack } from '../color-track';
import { ColorValue } from '../color-value';
import { SaturationArea } from '../saturation-area';
import { Swatch } from '../swatch';

type ColorPickerPanelProps = {
	color: Hsva;
	hex: string;
	format: ColorFormat;
	formatOptions: readonly ColorFormat[];
	onFormatChange: (format: ColorFormat) => void;
	label: string;
	alpha: boolean;
	presets: readonly string[];
	disabled: boolean;
	onChange: (next: Hsva) => void;
};

export function ColorPickerPanel({
	color,
	hex,
	format,
	formatOptions,
	onFormatChange,
	label,
	alpha,
	presets,
	disabled,
	onChange,
}: ColorPickerPanelProps) {
	const valueId = useId();
	const hue = Math.round(color.h);
	const opaque = hex.slice(0, 7);
	const swatches = new Set(
		presets.flatMap((preset) => {
			const normalized = normalizeHex(preset);
			return normalized === undefined ? [] : [normalized.slice(0, alpha ? 9 : 7)];
		}),
	);

	function applyHex(next: string) {
		if (next === hex) return;
		const parsed = fromHex(next);
		onChange(parsed.s === 0 ? { ...parsed, h: color.h } : parsed);
	}

	return (
		// The editors must not inherit the name of a surrounding Base UI Field.
		<Field.Root
			role="group"
			aria-label={label}
			data-slot="color-picker-panel"
			className={cn('grid gap-3', disabled && 'opacity-50')}
		>
			<SaturationArea color={color} disabled={disabled} onChange={onChange} />
			<div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4">
				<Swatch color={hex} className={cn('rounded-md', alpha ? 'size-16' : 'size-10')} />
				<div className="grid gap-1">
					<ColorTrack
						label="Hue"
						value={hue}
						max={360}
						valueText={`${hue}°`}
						color={`hsl(${hue} 100% 50%)`}
						gradient="linear-gradient(90deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)"
						disabled={disabled}
						onChange={(h) => onChange({ ...color, h })}
					/>
					{alpha && (
						<ColorTrack
							label="Opacity"
							value={Math.round(color.a * 255)}
							max={255}
							valueText={`${Number((color.a * 100).toFixed(1))}%`}
							color={opaque}
							gradient={`linear-gradient(90deg, ${opaque}00, ${opaque})`}
							checker
							disabled={disabled}
							onChange={(value) => onChange({ ...color, a: value / 255 })}
						/>
					)}
				</div>
			</div>
			<ColorValue
				id={valueId}
				hex={hex}
				format={format}
				formatOptions={formatOptions}
				alpha={alpha}
				disabled={disabled}
				onFormatChange={onFormatChange}
				onChange={applyHex}
			/>
			{swatches.size > 0 && (
				<div role="group" aria-label="Preset colors" className="grid gap-2 border-t pt-2.5">
					<span aria-hidden="true" className="text-xs text-muted-foreground">
						Presets
					</span>
					<div className="flex flex-wrap gap-1.5">
						{[...swatches].map((preset) => (
							<button
								key={preset}
								type="button"
								title={preset}
								aria-label={preset}
								aria-pressed={preset === hex}
								disabled={disabled}
								className="relative grid size-6 cursor-pointer place-items-center rounded-sm outline-ring hover:outline-1 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed aria-pressed:outline-1 aria-pressed:outline-offset-2"
								onClick={() => applyHex(preset)}
							>
								<Swatch color={preset} className="size-full" />
								{preset === hex && (
									<Check
										aria-hidden="true"
										className="absolute size-3.5 rounded-full bg-background p-0.5 text-foreground"
									/>
								)}
							</button>
						))}
					</div>
				</div>
			)}
		</Field.Root>
	);
}
