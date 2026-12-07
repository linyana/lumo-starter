import type { Control } from '../registry';

// A prop offered as a picker, with the words it takes written out: a variant, a size ladder, a
// placement. Everything else a demo sends is shaped from its type when the page renders.
export const choices = (options: readonly string[], hint: string): Control => ({
	kind: 'choice',
	options,
	hint,
});

export const words = (hint: string): Control => ({ kind: 'text', hint });

// How a prop is offered: enumerated strings where a demo says so, numbers as sliders, other
// strings as free text, booleans as what is left.
export function withAutoChoices({
	controls,
	props,
}: {
	controls: Record<string, Control>;
	props: Record<string, unknown>;
}): Record<string, Control> {
	const merged: Record<string, Control> = { ...controls };

	for (const [prop, value] of Object.entries(props)) {
		if (prop === 'off' || prop === 'text' || prop.startsWith('__')) continue;
		if (typeof value === 'boolean') continue;

		const declared = controls[prop];
		if (declared?.kind === 'choice') continue;

		if (typeof value === 'number') {
			merged[prop] = declared ?? { kind: 'number', hint: `${prop} takes a number` };
			continue;
		}

		if (typeof value === 'string' && declared === undefined) {
			merged[prop] = { kind: 'text', hint: `${JSON.stringify(value)} — the page's own words` };
		}
	}

	return merged;
}
