import type { ColorFormat } from './color-format';

export type ColorPickerProps = {
	/** Hex color in #RGB, #RGBA, #RRGGBB, or #RRGGBBAA notation. */
	value?: string;
	defaultValue?: string;
	/** Emits lowercase hex, with an alpha byte only for translucent colors. */
	onChange?: (value: string) => void;
	/** Accessible name of the color setting. */
	label?: string;
	alpha?: boolean;
	/** Format options in menu order, starting with the initial format. Pass null to hide the menu and use Hex. */
	formats?: readonly ColorFormat[] | null;
	/** Hex swatches to offer. Omit for the built-in palette, or pass null to hide it. */
	presets?: readonly string[] | null;
	inline?: boolean;
	disabled?: boolean;
	name?: string;
	className?: string;
};
