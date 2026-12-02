import type { ReactNode } from 'react';
import { components } from './manifest';
import type { Control } from './control';

export type { Control } from './control';

export type DemoProps = Record<string, unknown>;

export type DemoCase = { label: string; props: DemoProps };

/**
 * One thing a product page does with the component. A scenario carries its own props, so the same
 * component writes itself into a rename form and a settings panel without one set bleeding into
 * the other; `cases` only exists where a reader needs to see the trigger as well as the result.
 */
export type DemoScenario = {
	title: string;
	note: string;
	/** The snippet beside the specimen, printed from the same element tree that renders it. */
	code: (props: DemoProps) => string;
	props: DemoProps;
	cases?: DemoCase[];
	render: (args: { props: DemoProps }) => ReactNode;
};

export type Demo = {
	controls: Record<string, Control>;
	text?: { title: string; placeholder: string };
	hidden: string[];
	props: DemoProps;
	/** How much room the page's demo needs as an overview tile; unspecified is `regular`. */
	overview?: 'compact' | 'regular' | 'tall' | 'xtall';
	/** The scenarios a product writes this component as. Without them, the page shows one specimen. */
	scenarios?: DemoScenario[];
	Stage: (args: { props: DemoProps }) => ReactNode;
	overlay?: boolean;
	usage: (props: DemoProps) => string;
};

const modules = import.meta.glob<Demo>('./demo/*.tsx', {
	eager: true,
	import: 'default',
	query: '?demo',
});

/*
 * A null prototype, because a demo module imports this file back: a plain object's `in` would see
 * `constructor` for a component with no demo and hand back a function instead of nothing.
 */
const demos: Record<string, Demo> = Object.assign(Object.create(null), modules);

export type ComponentEntry = {
	name: string;
	category: string;
	path: string;
	demo: Demo;
};

export const entries: ComponentEntry[] = components.flatMap((item) => {
	const demo = demos[`./demo/${item.name}.tsx`];
	return demo === undefined
		? []
		: [{ name: item.name, category: item.category, path: item.path, demo }];
});

export const entryOf = (name: string): ComponentEntry | undefined =>
	entries.find((item) => item.name.toLowerCase() === name.toLowerCase());
