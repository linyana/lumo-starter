import { describe, expect, it } from 'vitest';
import { tagOverflow } from './overflow';

describe('tagOverflow', () => {
	it('shows every tag when no limit is set', () => {
		expect(tagOverflow({ values: ['a', 'b'] })).toEqual({ shown: ['a', 'b'], omitted: [] });
	});

	it('shows every tag when the limit is not reached', () => {
		expect(tagOverflow({ values: ['a', 'b'], max: 2 })).toEqual({
			shown: ['a', 'b'],
			omitted: [],
		});
	});

	it('folds the tags past the limit', () => {
		expect(tagOverflow({ values: ['a', 'b', 'c', 'd'], max: 2 })).toEqual({
			shown: ['a', 'b'],
			omitted: ['c', 'd'],
		});
	});

	it('hides every tag when the limit is zero', () => {
		expect(tagOverflow({ values: ['a', 'b'], max: 0 })).toEqual({
			shown: [],
			omitted: ['a', 'b'],
		});
	});
});
