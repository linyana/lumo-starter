import { describe, expect, it } from 'vitest';
import { searchOf, type SearchablePage } from './search-query';

const pages: SearchablePage[] = [
	{ path: '/design/components/CardGroup', label: 'CardGroup', section: 'display' },
	{ path: '/design/components/Card', label: 'Card', section: 'display' },
	{ path: '/design/components/DatePicker', label: 'DatePicker', section: 'form' },
	{ path: '/design/tokens', label: 'Tokens', section: 'Foundations' },
];

const labels = (query: string): string[] => searchOf({ pages, query }).map((page) => page.label);

describe('searchOf', () => {
	it('lists every page while the query is empty', () => {
		expect(labels('')).toEqual(['CardGroup', 'Card', 'DatePicker', 'Tokens']);
	});

	it('every word of the query has to appear somewhere in the page', () => {
		expect(labels('date pick')).toEqual(['DatePicker']);
		expect(labels('date tokens')).toEqual([]);
	});

	it('ignores case and punctuation, so a path is as searchable as a label', () => {
		expect(labels('/design/tokens')).toEqual(['Tokens']);
		expect(labels('date-picker')).toEqual(['DatePicker']);
		expect(labels('TOKENS')).toEqual(['Tokens']);
	});

	it('ranks the page whose label is the query above the one that only contains it', () => {
		expect(labels('card')).toEqual(['Card', 'CardGroup']);
	});
});
