import { describe, expect, it } from 'vitest';
import {
	dateFromParts,
	formatDate,
	isDateDisabled,
	monthGrid,
	orderRange,
	parseFormat,
	partsOf,
	withPart,
	type DateParts,
} from './date';

const parts = ({ year, month, day }: DateParts): DateParts => ({ year, month, day });

describe('parseFormat', () => {
	it('reads tokens and their separators in order', () => {
		expect(parseFormat('YYYY-MM-DD')).toEqual([
			{ kind: 'token', token: 'YYYY' },
			{ kind: 'literal', text: '-' },
			{ kind: 'token', token: 'MM' },
			{ kind: 'literal', text: '-' },
			{ kind: 'token', token: 'DD' },
		]);
	});

	it('treats a bracketed run as a literal', () => {
		expect(parseFormat('[Week] w')).toEqual([
			{ kind: 'literal', text: 'Week' },
			{ kind: 'literal', text: ' w' },
		]);
	});
});

describe('formatDate', () => {
	const date = new Date(2025, 2, 18);

	it('fills each token at its own width', () => {
		expect(formatDate({ date, format: 'YYYY-MM-DD' })).toBe('2025-03-18');
		expect(formatDate({ date, format: 'D/M/YY' })).toBe('18/3/25');
		expect(formatDate({ date, format: 'ddd, MMM D' })).toBe('Tue, Mar 18');
	});

	it('prints nothing for no date', () => {
		expect(formatDate({ date: null, format: 'YYYY-MM-DD' })).toBe('');
	});
});

describe('dateFromParts', () => {
	it('needs a year and, below that, the parts the picker shows', () => {
		expect(
			dateFromParts({ parts: parts({ year: 2025, month: 3, day: 18 }), picker: 'date' }),
		).toEqual(new Date(2025, 2, 18));
		expect(
			dateFromParts({ parts: parts({ year: 2025, month: 3, day: null }), picker: 'date' }),
		).toBe(null);
		expect(
			dateFromParts({ parts: parts({ year: 2025, month: 3, day: null }), picker: 'month' }),
		).toEqual(new Date(2025, 2, 1));
		expect(
			dateFromParts({ parts: parts({ year: 2025, month: null, day: null }), picker: 'year' }),
		).toEqual(new Date(2025, 0, 1));
	});

	it('clamps a day the month does not have', () => {
		expect(
			dateFromParts({ parts: parts({ year: 2025, month: 2, day: 31 }), picker: 'date' }),
		).toEqual(new Date(2025, 1, 28));
	});
});

describe('withPart', () => {
	it('pulls the day down when the month gets shorter', () => {
		const january = partsOf(new Date(2025, 0, 31));
		expect(withPart({ parts: january, type: 'month', value: 2 })).toEqual(
			parts({ year: 2025, month: 2, day: 28 }),
		);
	});

	it('leaves an empty day empty', () => {
		expect(
			withPart({ parts: parts({ year: 2025, month: 3, day: null }), type: 'year', value: 2024 }),
		).toEqual(parts({ year: 2024, month: 3, day: null }));
	});
});

describe('monthGrid', () => {
	it('starts on the requested weekday and always covers six weeks', () => {
		const grid = monthGrid({ view: new Date(2025, 2, 18), weekStartsOn: 1 });
		expect(grid).toHaveLength(42);
		expect(grid[0]?.getDay()).toBe(1);
		expect(grid[0]).toEqual(new Date(2025, 1, 24));
		expect(grid[41]).toEqual(new Date(2025, 3, 6));
	});
});

describe('orderRange', () => {
	it('puts the earlier day first', () => {
		expect(orderRange({ start: new Date(2025, 2, 18), end: new Date(2025, 2, 4) })).toEqual([
			new Date(2025, 2, 4),
			new Date(2025, 2, 18),
		]);
	});
});

describe('isDateDisabled', () => {
	it('keeps both bounds inclusive', () => {
		const bounds = {
			minDate: new Date(2025, 2, 4),
			maxDate: new Date(2025, 2, 18),
			picker: 'date' as const,
		};
		expect(isDateDisabled({ ...bounds, date: new Date(2025, 2, 3) })).toBe(true);
		expect(isDateDisabled({ ...bounds, date: new Date(2025, 2, 4) })).toBe(false);
		expect(isDateDisabled({ ...bounds, date: new Date(2025, 2, 18) })).toBe(false);
		expect(isDateDisabled({ ...bounds, date: new Date(2025, 2, 19) })).toBe(true);
	});

	it('compares months by month when the picker is coarse', () => {
		expect(
			isDateDisabled({
				date: new Date(2025, 2, 1),
				picker: 'month',
				minDate: new Date(2025, 2, 18),
			}),
		).toBe(false);
	});

	it('adds the caller’s own rule', () => {
		expect(
			isDateDisabled({
				date: new Date(2025, 2, 18),
				picker: 'date',
				disabledDate: (date) => date.getDay() === 2,
			}),
		).toBe(true);
	});
});
