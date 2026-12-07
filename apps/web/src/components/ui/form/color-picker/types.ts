export type ColorPickerProps = {
	/** Hex color in #RGB, #RGBA, #RRGGBB, or #RRGGBBAA notation. */
	value?: string;
	defaultValue?: string;
	/** Emits lowercase hex, with an alpha byte only for translucent colors. */
	onChange?: (value: string) => void;
	/** Accessible name of the color setting. */
	label?: string;
	alpha?: boolean;
	/** Hex swatches to offer. Pass an empty array to hide the palette. */
	presets?: readonly string[];
	inline?: boolean;
	disabled?: boolean;
	name?: string;
	className?: string;
};
