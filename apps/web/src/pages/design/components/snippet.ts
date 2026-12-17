/** One line of a snippet, with the identity the animation needs to tell an edit from an insert. */
export type Row = { id: number; text: string };

export function exampleBody(source: string): string {
	const body = source.match(
		/^export default function Example\(\) \{\r?\n([\s\S]*)\r?\n\}\s*$/m,
	)?.[1];
	if (body === undefined) return source.trim();

	return body
		.split(/\r?\n/)
		.map((line) => line.replace(/^(?:\t| {2})/, ''))
		.join('\n')
		.trim();
}

const prefixOf = ({ rows, lines }: { rows: Row[]; lines: string[] }): number => {
	const limit = Math.min(rows.length, lines.length);
	let index = 0;
	while (index < limit && rows[index]!.text === lines[index]) index += 1;
	return index;
};

const suffixOf = ({
	rows,
	lines,
	prefix,
}: {
	rows: Row[];
	lines: string[];
	prefix: number;
}): number => {
	const limit = Math.min(rows.length, lines.length) - prefix;
	let count = 0;
	while (count < limit && rows[rows.length - 1 - count]!.text === lines[lines.length - 1 - count]) {
		count += 1;
	}
	return count;
};

/**
 * The snippet's lines, each keeping the id it had before, so only the lines that came or went are
 * animated. Lines of the same count keep their ids position by position: `size="md"` becoming
 * `size="lg"` is an edit to that line, not a row closing while another opens in its place.
 */
export function rowsOf({
	current,
	lines,
	counter,
}: {
	current: Row[];
	lines: string[];
	counter: { current: number };
}): Row[] {
	if (current.length === lines.length && current.every((row, index) => row.text === lines[index])) {
		return current;
	}

	if (current.length === lines.length) {
		return lines.map((text, index) => ({ id: current[index]!.id, text }));
	}

	const prefix = prefixOf({ rows: current, lines });
	const suffix = suffixOf({ rows: current, lines, prefix });

	return lines.map((text, index) => {
		const fromEnd = lines.length - 1 - index;
		if (index < prefix) return { id: current[index]!.id, text };
		if (fromEnd < suffix) return { id: current[current.length - 1 - fromEnd]!.id, text };
		counter.current += 1;
		return { id: counter.current, text };
	});
}
