import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import {
	PopoverPopup,
	PopoverPortal,
	PopoverPositioner,
	PopoverRoot,
	PopoverTrigger,
} from '@/components/ui/overlay/popover/parts';
import { Button } from '@/components/ui/form/button';
import { fromHex, normalizeHex, toHex, type Hsva } from './color';
import type { ColorFormat } from './color-format';
import { ColorPickerPanel, Swatch } from './parts';
import type { ColorPickerProps } from './types';

export { parseColorValue as parseColorPickerValue, type ColorFormat } from './color-format';
export type { ColorPickerProps } from './types';

const defaultColor = '#4263eb';
const defaultFormats: readonly ColorFormat[] = ['hex', 'rgb', 'hsl', 'oklch'];
const defaultPresets = [
	'#26272b',
	'#ffffff',
	'#d44352',
	'#db742b',
	'#d2a325',
	'#278a67',
	defaultColor,
	'#8455bd',
];

export function ColorPicker({
	value,
	defaultValue = defaultColor,
	onChange,
	label = 'Color',
	alpha = false,
	formats = defaultFormats,
	presets = defaultPresets,
	inline = false,
	disabled = false,
	name,
	className,
}: ColorPickerProps) {
	const [preferredFormat, setFormat] = useState<ColorFormat>();
	const format =
		preferredFormat !== undefined && formats?.includes(preferredFormat)
			? preferredFormat
			: (formats?.[0] ?? 'hex');
	const [selection, setSelection] = useState(() =>
		fromHex(normalizeHex(defaultValue) ?? defaultColor),
	);
	const selectedHex = toHex({ color: selection, alpha });
	const hex =
		value === undefined
			? selectedHex
			: (normalizeHex(value) ?? defaultColor).slice(0, alpha ? 9 : 7);
	const color = hex === selectedHex ? selection : fromHex(hex);
	if (color !== selection) setSelection(color);

	function update(next: Hsva) {
		const nextHex = toHex({ color: next, alpha });
		setSelection(next);
		if (nextHex !== hex) onChange?.(nextHex);
	}

	const panel = (
		<ColorPickerPanel
			color={color}
			hex={hex}
			format={format}
			formatOptions={formats ?? []}
			onFormatChange={setFormat}
			label={label}
			alpha={alpha}
			presets={presets ?? []}
			disabled={disabled}
			onChange={update}
		/>
	);

	return (
		<>
			{name !== undefined && <input type="hidden" name={name} value={hex} disabled={disabled} />}
			{inline ? (
				<div
					data-slot="color-picker"
					className={cn(
						'w-96 max-w-full rounded-lg border bg-popover p-3 text-popover-foreground',
						className,
					)}
				>
					{panel}
				</div>
			) : (
				<PopoverRoot>
					<PopoverTrigger
						data-slot="color-picker"
						disabled={disabled}
						aria-label={`${label}: ${hex}`}
						render={<Button variant="outline" size="sm" className={className} />}
					>
						<span className="flex items-center gap-2">
							<Swatch color={hex} className="size-4" />
							<span className="font-mono">{hex}</span>
							<ChevronDown aria-hidden="true" className="ms-1 size-3.5 text-muted-foreground" />
						</span>
					</PopoverTrigger>
					<PopoverPortal>
						<PopoverPositioner align="start" className="motion-reduce:transition-none">
							<PopoverPopup
								aria-label={label}
								className={cn(
									'max-h-(--available-height) w-96 max-w-(--available-width) overflow-y-auto',
									'data-ending-style:duration-(--duration-state) data-ending-style:ease-in',
									'motion-safe:data-ending-style:data-instant:transition-[opacity,scale]',
									'motion-reduce:transition-none',
								)}
							>
								{panel}
							</PopoverPopup>
						</PopoverPositioner>
					</PopoverPortal>
				</PopoverRoot>
			)}
		</>
	);
}
