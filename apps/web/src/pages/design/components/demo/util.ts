import type { DemoProps } from '../registry';

// A prop the panel no longer sends: the component falls back to its own default.
export const offOf = (props: DemoProps): string[] =>
	Array.isArray(props.off) ? (props.off as string[]) : [];

/** A flag the panel is still sending, as a snippet writes it: the bare attribute or nothing. */
export const onOf = ({ props, key }: { props: DemoProps; key: string }): boolean =>
	props[key] === true && !offOf(props).includes(key);

/** A snippet's lines, with the ones a switched-off prop does not earn left out. */
export const lines = (...parts: (string | false | undefined)[]): string =>
	parts.filter((part): part is string => typeof part === 'string').join('\n');

export function propOf<Value>({
	props,
	key,
	on,
	absent,
}: {
	props: DemoProps;
	key: string;
	on: Value;
	absent: Value;
}): Value {
	return offOf(props).includes(key) ? absent : on;
}

export function textOf({ props, own }: { props: DemoProps; own: string }): string {
	const typed = props.text;
	return typeof typed === 'string' && typed !== '' ? typed : own;
}

// The words a hint opens with, as the values a picker offers: "soft · solid fills…" is soft, solid.
export function splitList(hint: string): string[] {
	const head = hint.split(/[·→]|\bor\b/)[0] ?? '';
	return head
		.split(/[/\s]+/)
		.map((word) => word.replace(/[^a-z0-9-]/gi, ''))
		.filter((word) => word.length > 0);
}

const literal = (value: unknown): string | undefined => {
	if (value === undefined) return undefined;
	if (typeof value === 'string') return JSON.stringify(value);
	if (typeof value === 'number' || typeof value === 'boolean') return String(value);
	if (value === null) return 'null';
	return undefined;
};

/**
 * A JSX element as a product page would write it: one attribute per literal prop the demo sends,
 * with `text` last and the page's own content as children. Handlers and data are left out.
 *
 * No JSX here, on purpose: this file is what every demo imports back into the registry, and a
 * module that needs the JSX runtime cannot be loaded by the registry's eager glob.
 */
export function tagOf({
	name,
	props,
	text,
	children,
}: {
	name: string;
	props: DemoProps;
	text?: string;
	children?: string;
}): string {
	const entries: [string, string][] = [];
	for (const [key, value] of Object.entries(props)) {
		if (key === 'off' || key === 'text' || key === 'children' || key.startsWith('__')) {
			continue;
		}
		const written = literal(value);
		if (written !== undefined) entries.push([key, written]);
	}
	if (text !== undefined) entries.push(['text', text]);

	if (entries.length === 0) {
		return children === undefined ? `<${name} />` : `<${name}>${children}</${name}>`;
	}

	const opening = `<${name} ${entries.map(([key, value]) => `${key}=${value}`).join(' ')}`;
	if (opening.length <= 60) {
		return children === undefined ? `${opening} />` : `${opening}>${children}</${name}>`;
	}

	const body = entries.map(([key, value]) => `  ${key}=${value}`).join('\n');
	return children === undefined
		? `<${name}\n${body}\n/>`
		: `<${name}\n${body}\n>\n  ${children}\n</${name}>`;
}
