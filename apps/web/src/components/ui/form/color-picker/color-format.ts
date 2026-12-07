import { clamp, normalizeHex, normalizeHue, readHex, writeHex, type Rgb } from './color';
import { oklchToRgb, rgbToOklch } from './oklch';

export type ColorFormat = 'hex' | 'rgb' | 'hsl' | 'oklch';

const number = /^([+-]?(?:\d*\.\d+|\d+)(?:e[+-]?\d+)?)(%|deg|grad|rad|turn)?$/i;

function scalar({
	text,
	scale = 1,
	percentOnly = false,
}: {
	text: string;
	scale?: number;
	percentOnly?: boolean;
}) {
	const match = number.exec(text);
	if (match === null) return undefined;
	const value = Number(match[1]);
	if (!Number.isFinite(value)) return undefined;
	if (match[2] === '%') return (value / 100) * scale;
	return match[2] === undefined && !percentOnly ? value : undefined;
}

function angle(text: string) {
	const match = number.exec(text);
	if (match === null || match[2] === '%') return undefined;
	const value = Number(match[1]);
	if (!Number.isFinite(value)) return undefined;
	switch (match[2]) {
		case 'grad':
			return normalizeHue((value % 400) * 0.9);
		case 'rad':
			return normalizeHue((value % (2 * Math.PI)) * (180 / Math.PI));
		case 'turn':
			return normalizeHue((value % 1) * 360);
		default:
			return normalizeHue(value);
	}
}

function hslToRgb({ h, s, l }: { h: number; s: number; l: number }): Rgb {
	const amplitude = s * Math.min(l, 1 - l);
	const channel = (offset: number) => {
		const k = (offset + h / 30) % 12;
		return l - amplitude * Math.max(-1, Math.min(k - 3, 9 - k, 1));
	};
	return [channel(0), channel(8), channel(4)];
}

function rgbToHsl([r, g, b]: Rgb) {
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const delta = max - min;
	const l = (max + min) / 2;
	if (delta === 0) return { h: 0, s: 0, l };
	const sector =
		max === r ? (g - b) / delta : max === g ? 2 + (b - r) / delta : 4 + (r - g) / delta;
	return { h: normalizeHue(60 * sector), s: delta / (1 - Math.abs(2 * l - 1)), l };
}

function channelsToRgb({
	format,
	channels: [x, y, z],
}: {
	format: string;
	channels: [string, string, string];
}): Rgb | undefined {
	if (format === 'rgb' || format === 'rgba') {
		const r = scalar({ text: x, scale: 255 });
		const g = scalar({ text: y, scale: 255 });
		const b = scalar({ text: z, scale: 255 });
		return r === undefined || g === undefined || b === undefined
			? undefined
			: [r / 255, g / 255, b / 255];
	}
	if (format === 'hsl' || format === 'hsla') {
		const h = angle(x);
		const s = scalar({ text: y, percentOnly: true });
		const l = scalar({ text: z, percentOnly: true });
		return h === undefined || s === undefined || l === undefined
			? undefined
			: hslToRgb({ h, s: clamp(s), l: clamp(l) });
	}
	const l = scalar({ text: x });
	const c = scalar({ text: y, scale: 0.4 });
	const h = angle(z);
	return l === undefined || c === undefined || h === undefined
		? undefined
		: oklchToRgb({ l: clamp(l), c: Math.max(0, c), h });
}

export function parseColorValue({
	text,
	alpha,
}: {
	text: string;
	alpha: boolean;
}): string | undefined {
	const hex = normalizeHex(text);
	if (hex !== undefined) return alpha ? hex : hex.slice(0, 7);

	const [, format, body] =
		/^(rgba?|hsla?|oklch)\(([^()]*)\)$/.exec(text.trim().toLowerCase()) ?? [];
	if (format === undefined || body === undefined) return undefined;

	let channels: string[];
	let opacity: string | undefined;
	if (body.includes(',')) {
		if (format === 'oklch' || body.includes('/')) return undefined;
		const parts = body.split(',').map((part) => part.trim());
		if (parts.length !== 3 && parts.length !== 4) return undefined;
		channels = parts.slice(0, 3);
		opacity = parts[3];
		if (
			format.startsWith('rgb') &&
			channels.some((part) => part.endsWith('%') !== channels[0]?.endsWith('%'))
		)
			return undefined;
	} else {
		const parts = body.split('/').map((part) => part.trim());
		if (parts.length > 2) return undefined;
		channels = parts[0]?.split(/\s+/) ?? [];
		opacity = parts[1];
	}

	const [x, y, z] = channels;
	if (channels.length !== 3 || !x || !y || !z) return undefined;
	const a = opacity === undefined ? 1 : scalar({ text: opacity });
	if (a === undefined) return undefined;
	const rgb = channelsToRgb({ format, channels: [x, y, z] });
	if (rgb === undefined || !rgb.every(Number.isFinite)) return undefined;
	return writeHex({ rgb, alpha: alpha ? a : 1 });
}

const decimal = ({ value, places }: { value: number; places: number }) =>
	Number(value.toFixed(places));

export function formatColorValue({ hex, format }: { hex: string; format: ColorFormat }): string {
	if (format === 'hex') return hex;
	const { rgb, alpha } = readHex(hex);
	const opacity = alpha === 1 ? '' : ` / ${decimal({ value: alpha, places: 3 })}`;
	if (format === 'rgb')
		return `rgb(${rgb.map((channel) => Math.round(channel * 255)).join(' ')}${opacity})`;
	if (format === 'hsl') {
		const { h, s, l } = rgbToHsl(rgb);
		return `hsl(${decimal({ value: h, places: 2 })} ${decimal({ value: s * 100, places: 2 })}% ${decimal({ value: l * 100, places: 2 })}%${opacity})`;
	}
	const { l, c, h } = rgbToOklch(rgb);
	return `oklch(${decimal({ value: l * 100, places: 2 })}% ${decimal({ value: c, places: 5 })} ${decimal({ value: h, places: 2 })}${opacity})`;
}
