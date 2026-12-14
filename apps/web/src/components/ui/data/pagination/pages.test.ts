import { describe, expect, it } from 'vitest';
import { pageList, type PageSlot } from './pages';

const values = (slots: PageSlot[]) =>
	slots.flatMap((slot) => (slot.value === undefined ? [] : [slot.value]));

const dropped = (slots: PageSlot[]) =>
	slots.filter((slot) => slot.compact).map((slot) => slot.value);

const order = (slots: PageSlot[]) => slots.map((slot) => slot.direction ?? slot.value);

describe('pageList', () => {
	it('lists every page when the run leaves no room for a gap', () => {
		expect(values(pageList({ page: 3, count: 5, siblings: 1 }))).toEqual([1, 2, 3, 4, 5]);
	});

	it('keeps both edges and one gap for a long run', () => {
		const slots = pageList({ page: 4, count: 24, siblings: 1 });

		expect(values(slots)).toEqual([1, 2, 3, 4, 5, 23, 24]);
		expect(order(slots)).toEqual([1, 2, 3, 4, 5, 'next', 23, 24]);
	});

	it('shows a single missing page rather than a gap', () => {
		expect(values(pageList({ page: 4, count: 8, siblings: 1 }))).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
	});

	it('points a gap back at the current page', () => {
		expect(order(pageList({ page: 20, count: 24, siblings: 1 }))).toEqual([
			1,
			2,
			'prev',
			19,
			20,
			21,
			22,
			23,
			24,
		]);
	});
});

describe('compact', () => {
	it('drops nothing while the whole run still fits a phone', () => {
		expect(dropped(pageList({ page: 4, count: 7, siblings: 1 }))).toEqual([]);
	});

	it('keeps only the pages around the current one once the run is longer', () => {
		expect(dropped(pageList({ page: 4, count: 8, siblings: 1 }))).toEqual([1, 2, 6, 7, 8]);
	});

	it('never drops a gap, so the far pages stay one press away', () => {
		const slots = pageList({ page: 4, count: 24, siblings: 1 });

		expect(dropped(slots)).toEqual([1, 2, 23, 24]);
		expect(
			slots.filter((slot) => slot.direction !== undefined).every((slot) => !slot.compact),
		).toBe(true);
	});

	it('keeps the window the caller asked for', () => {
		expect(dropped(pageList({ page: 10, count: 24, siblings: 2 }))).toEqual([1, 2, 3, 22, 23, 24]);
	});
});
