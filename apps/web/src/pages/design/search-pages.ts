import { components } from './components/manifest';
import { entryOf, type Demo } from './components/registry';

export type DesignSearchPage = {
	path: string;
	label: string;
	section: string;
	summary: string;
	demo?: Demo;
};

const pages: DesignSearchPage[] = [
	{
		path: '/design/components',
		label: 'Overview',
		section: 'Workspace',
		summary: 'Open a component to compare live examples and browse their code, props, and tokens.',
	},
	{
		path: '/design',
		label: 'Playground',
		section: 'Workspace',
		summary: 'Try everyday workspace flows built with the same components as the app.',
	},
	{
		path: '/design/tokens',
		label: 'Tokens',
		section: 'Workspace',
		summary: 'Every token is read out of styles/index.css. Change one and watch the page react.',
	},
	{
		path: '/design/concepts',
		label: 'Concepts',
		section: 'Workspace',
		summary:
			'See how shared design rules change what a component communicates and how it responds.',
	},
];

export const searchPages: DesignSearchPage[] = [
	...pages,
	...components.map((item) => ({
		path: `/design/components/${item.name}`,
		label: item.name,
		section: item.category,
		summary: item.path,
		demo: entryOf(item.name)?.demo,
	})),
];
