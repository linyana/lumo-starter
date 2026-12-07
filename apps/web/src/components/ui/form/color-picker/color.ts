export type Hsva = { h: number; s: number; v: number; a: number };
export type Rgb = readonly [r: number, g: number, b: number];

const readByte = (hex: string) => Number.parseInt(hex, 16) / 255;
const byte = (channel: number) =>
	Math.round(channel * 255)
		.toString(16)
		.padStart(2, '0');

export const normalizeHex = (value: string): string | undefined => {
	const input = value.trim().replace(/^#/, '').toLowerCase();
	if (!/^(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(input)) return undefined;
	const hex = input.length < 5 ? [...input].map((digit) => digit.repeat(2)).join('') : input;
	return `#${hex.length === 8 && hex.endsWith('ff') ? hex.slice(0, 6) : hex}`;
};

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const normalizeHue = (hue: number) => ((hue % 360) + 360) % 360;

export function readHex(hex: string): { rgb: Rgb; alpha: number } {
	return {
		rgb: [readByte(hex.slice(1, 3)), readByte(hex.slice(3, 5)), readByte(hex.slice(5, 7))],
		alpha: hex.length === 9 ? readByte(hex.slice(7, 9)) : 1,
	};
}

export function writeHex({ rgb, alpha }: { rgb: Rgb; alpha: number }): string {
	const opacity = byte(clamp(alpha));
	return `#${rgb.map((channel) => byte(clamp(channel))).join('')}${opacity === 'ff' ? '' : opacity}`;
}

export function fromHex(hex: string): Hsva {
	const {
		rgb: [r, g, b],
		alpha,
	} = readHex(hex);
	const v = Math.max(r, g, b);
	const delta = v - Math.min(r, g, b);
	const sector =
		delta === 0
			? 0
			: v === r
				? (g - b) / delta
				: v === g
					? (b - r) / delta + 2
					: (r - g) / delta + 4;

	return {
		h: normalizeHue(sector * 60),
		s: v === 0 ? 0 : delta / v,
		v,
		a: alpha,
	};
}

export function toHex({ color: { h, s, v, a }, alpha }: { color: Hsva; alpha: boolean }): string {
	const channel = (offset: number) => {
		const sector = (offset + h / 60) % 6;
		return v * (1 - s * Math.max(0, Math.min(sector, 4 - sector, 1)));
	};
	return writeHex({ rgb: [channel(5), channel(3), channel(1)], alpha: alpha ? a : 1 });
}
