import type { ComponentType } from 'react';
import type { Control } from './control';
import { components } from './manifest';
import { exampleBody } from './snippet';

export type { Control } from './control';

export type DemoProps = Record<string, unknown>;

export type DemoScenario = {
	title: string;
	note: string;
	code: (props: DemoProps) => string;
	props: DemoProps;
	Preview: ComponentType<{ props: DemoProps }>;
};

export type Demo = {
	controls: Record<string, Control>;
	text?: { title: string; placeholder: string };
	props: DemoProps;
	overview?: 'compact' | 'regular' | 'tall' | 'xtall';
	title?: string;
	note?: string;
	Stage: ComponentType<{ props: DemoProps }>;
	usage: (props: DemoProps) => string;
};

type ExampleModule = {
	title: string;
	description: string;
	default: ComponentType;
};

type Example = {
	id: string;
	title: string;
	description: string;
	Preview: ComponentType;
	code: string;
};

const demos = import.meta.glob<Demo>('./examples/*/00-playground/index.tsx', {
	eager: true,
	import: 'default',
});

const scenarios = import.meta.glob<DemoScenario>('./examples/*/scenario-*/index.tsx', {
	eager: true,
	import: 'default',
});

const exampleModules = import.meta.glob<ExampleModule>(
	['./examples/*/[0-9][0-9]-*/index.tsx', '!./examples/*/00-playground/index.tsx'],
	{
		eager: true,
	},
);

const exampleSources = import.meta.glob<string>(
	['./examples/*/[0-9][0-9]-*/index.tsx', '!./examples/*/00-playground/index.tsx'],
	{
		eager: true,
		import: 'default',
		query: '?raw',
	},
);

function examplesOf(name: string): Example[] {
	return Object.keys(exampleModules)
		.filter((path) => path.startsWith(`./examples/${name}/`))
		.sort()
		.map((path) => {
			const module = exampleModules[path]!;
			const folder = path.split('/')[3]!;
			return {
				id: `example-${folder.slice(3)}`,
				title: module.title,
				description: module.description,
				Preview: module.default,
				code: exampleBody(exampleSources[path]!),
			};
		});
}

export type ComponentEntry = {
	name: string;
	category: string;
	path: string;
	demo: Demo;
	examples: Example[];
	scenarios: DemoScenario[];
};

export const entries: ComponentEntry[] = components.flatMap(({ name, category, path }) => {
	const demo = demos[`./examples/${name}/00-playground/index.tsx`];
	if (demo === undefined) return [];

	return [
		{
			name,
			category,
			path,
			demo,
			examples: examplesOf(name),
			scenarios: Object.keys(scenarios)
				.filter((file) => file.startsWith(`./examples/${name}/`))
				.sort()
				.map((file) => scenarios[file]!),
		},
	];
});

export const entryOf = (name: string): ComponentEntry | undefined =>
	entries.find((item) => item.name.toLowerCase() === name.toLowerCase());
