import type { Demo, DemoProps, DemoScenario } from './registry';

/** A page's examples, in the order its overview tile and its detail page use them. */
export function scenariosOf(demo: Demo): DemoScenario[] {
	if (demo.scenarios !== undefined && demo.scenarios.length > 0) return demo.scenarios;

	return [
		{
			title: 'Specimen',
			note: 'the component on its own, with the props a page would give it',
			code: demo.usage,
			props: demo.props,
			render: (args: { props: DemoProps }) => <demo.Stage {...args} />,
		},
	];
}

/**
 * The page id an overview tile links to: the component, then the example, so a tile opens its own
 * case rather than the first one the page happens to show.
 */
export const elementId = ({ name, scenario }: { name: string; scenario: number }): string =>
	scenario === 0 ? `example-${name}` : `example-${name}-${scenario}`;
