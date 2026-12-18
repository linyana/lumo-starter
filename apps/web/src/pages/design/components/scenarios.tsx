import type { ComponentEntry, DemoScenario } from './registry';

export function scenariosOf({
	demo,
	scenarios,
}: ComponentEntry): [DemoScenario, ...DemoScenario[]] {
	return [
		{
			title: demo.title ?? 'Playground',
			note: demo.note ?? 'Try the component and inspect the code for this preview.',
			code: demo.usage,
			props: demo.props,
			Preview: demo.Stage,
		},
		...scenarios,
	];
}

export const elementId = ({ name, scenario }: { name: string; scenario: number }): string =>
	scenario === 0 ? `example-${name}` : `example-${name}-${scenario}`;
