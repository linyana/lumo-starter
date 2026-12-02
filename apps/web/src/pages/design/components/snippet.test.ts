import { describe, expect, it } from 'vitest';
import { rowsOf, type Row } from './snippet';

const counter = { current: 0 };
const rows = (lines: string[]): Row[] => rowsOf({ current: [], lines, counter });
const ids = (list: Row[]): number[] => list.map((row) => row.id);
const texts = (list: Row[]): string[] => list.map((row) => row.text);

describe('rowsOf', () => {
	it('keeps the same rows when nothing changed', () => {
		const before = rows(['a', 'b']);
		expect(rowsOf({ current: before, lines: ['a', 'b'], counter })).toBe(before);
	});

	it('gives an inserted line a new id and leaves the rest where they were', () => {
		const before = rows(['a', 'b', 'c']);
		const after = rowsOf({ current: before, lines: ['a', 'x', 'b', 'c'], counter });

		expect(texts(after)).toEqual(['a', 'x', 'b', 'c']);
		expect(ids(after)).toEqual([before[0]!.id, expect.any(Number), before[1]!.id, before[2]!.id]);
		expect(before.map((row) => row.id)).not.toContain(after[1]!.id);
	});

	it('keeps the survivors of a removal, including the lines after it', () => {
		const before = rows(['a', 'x', 'b', 'c']);
		const after = rowsOf({ current: before, lines: ['a', 'b', 'c'], counter });

		expect(ids(after)).toEqual([before[0]!.id, before[2]!.id, before[3]!.id]);
	});

	it('edits a line in place instead of closing it and opening another', () => {
		const before = rows(['a', 'size="md"', 'c']);
		const after = rowsOf({ current: before, lines: ['a', 'size="lg"', 'c'], counter });

		expect(ids(after)).toEqual(ids(before));
		expect(texts(after)).toEqual(['a', 'size="lg"', 'c']);
	});

	it('appends a run of new lines without disturbing the ones above', () => {
		const before = rows(['a', 'b']);
		const after = rowsOf({ current: before, lines: ['a', 'b', 'c', 'd'], counter });

		expect(ids(after)).toEqual([
			before[0]!.id,
			before[1]!.id,
			expect.any(Number),
			expect.any(Number),
		]);
		expect(after[2]!.id).not.toBe(after[3]!.id);
	});

	it('settles: running the result through again changes nothing', () => {
		const before = rows(['a', 'b']);
		const after = rowsOf({ current: before, lines: ['a', 'x', 'b'], counter });

		expect(rowsOf({ current: after, lines: ['a', 'x', 'b'], counter })).toBe(after);
	});
});
