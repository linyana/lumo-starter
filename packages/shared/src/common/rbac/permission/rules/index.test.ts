import { describe, expect, it } from 'vitest';
import { PERMISSION_GROUPS, PERMISSION_KEYS, PERMISSION_RESOURCES } from '../constants';
import type { Permission } from '../types';
import {
	ancestorsOf,
	childrenOf,
	effectivePermissions,
	expand,
	groupOf,
	labelOf,
	parentOf,
	permissionTree,
	resourceOf,
} from './index';

describe('the catalog', () => {
	it('names every key after a resource', () => {
		const known = PERMISSION_RESOURCES.map((resource) => resource.key);

		for (const key of PERMISSION_KEYS) {
			expect(known).toContain(resourceOf(key));
		}
	});

	it('files every key under a declared group', () => {
		const known = PERMISSION_GROUPS.map((group) => group.key);

		for (const key of PERMISSION_KEYS) {
			expect(known).toContain(groupOf(key));
		}
	});

	it('refines only something filed beside it', () => {
		for (const key of PERMISSION_KEYS) {
			const parent = parentOf(key);
			if (parent === undefined) continue;

			expect(PERMISSION_KEYS).toContain(parent);
			expect(resourceOf(parent)).toBe(resourceOf(key));
			expect(groupOf(parent)).toBe(groupOf(key));
		}
	});

	it('refines one level deep, so an ancestor never chains', () => {
		for (const key of PERMISSION_KEYS) {
			const parent = parentOf(key);
			if (parent === undefined) continue;

			expect(parentOf(parent)).toBeUndefined();
			expect(ancestorsOf(key)).toEqual([parent]);
		}
	});

	it('never lists a permission as its own child', () => {
		for (const key of PERMISSION_KEYS) {
			expect(childrenOf(key)).not.toContain(key);
		}
	});

	it('gives every key a label of its own', () => {
		const labels = PERMISSION_KEYS.map(labelOf);

		expect(new Set(labels).size).toBe(labels.length);
	});
});

describe('expand', () => {
	// The shipped catalog carries no refinement yet, so the rule is exercised over a stand-in one.
	const parent = (permission: Permission): Permission | undefined =>
		permission === 'member:update' ? 'member:read' : undefined;

	it('grants what a held refinement refines', () => {
		expect(expand({ held: ['member:update'], parent })).toEqual(['member:update', 'member:read']);
	});

	it('never grants a refinement from its parent', () => {
		expect(expand({ held: ['member:read'], parent })).toEqual(['member:read']);
	});

	it('leaves a permission that refines nothing alone', () => {
		expect(expand({ held: ['audit:read'], parent })).toEqual(['audit:read']);
	});

	it('deduplicates overlapping holdings', () => {
		expect(expand({ held: ['member:read', 'member:update'], parent })).toEqual([
			'member:read',
			'member:update',
		]);
	});
});

describe('effectivePermissions', () => {
	it('returns what was held when nothing in it is a refinement', () => {
		expect(effectivePermissions({ held: ['member:read', 'audit:read'] })).toEqual([
			'member:read',
			'audit:read',
		]);
	});
});

describe('permissionTree', () => {
	const tree = permissionTree();

	it('gives every resource a cell per group, in declared order', () => {
		expect(tree).toHaveLength(PERMISSION_RESOURCES.length);

		for (const row of tree) {
			expect(row.cells.map((cell) => cell.group)).toEqual(
				PERMISSION_GROUPS.map((group) => group.key),
			);
		}
	});

	it('puts every key in exactly one cell, as a root or a child', () => {
		const seen = tree.flatMap((row) =>
			row.cells.flatMap((cell) =>
				cell.roots.flatMap((root) => [root.permission, ...root.children]),
			),
		);

		expect(seen).toHaveLength(PERMISSION_KEYS.length);
		expect([...seen].sort()).toEqual([...PERMISSION_KEYS].sort());
	});

	it('leaves a group a resource does not offer empty, so the grid can show the gap', () => {
		const audit = tree.find((row) => row.resource === 'audit');
		const remove = audit?.cells.find((cell) => cell.group === 'delete');

		expect(remove?.roots).toEqual([]);
	});
});
