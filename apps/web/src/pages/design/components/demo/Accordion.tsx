import { Accordion } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, onOf } from './util';

const sections = [
	{
		value: 'sessions',
		title: 'Session lifetime',
		content: 'Access tokens live 15 minutes; refresh tokens 30 days.',
	},
	{
		value: 'webhooks',
		title: 'Webhooks',
		content: 'https://example.com/hooks/lumo',
	},
	{
		value: 'danger',
		title: 'Delete workspace',
		content: 'This cannot be undone.',
	},
];

const defaultValueOf = (props: DemoProps) => {
	if (!onOf({ props, key: 'open' })) return [];
	return onOf({ props, key: 'multiple' }) ? ['sessions', 'webhooks'] : ['sessions'];
};

const Stage = ({ props }: { props: DemoProps }) => {
	const multiple = onOf({ props, key: 'multiple' });
	const defaultValue = defaultValueOf(props);

	return (
		<div className="w-full max-w-sm">
			<Accordion
				key={`${multiple}:${defaultValue.join(',')}`}
				items={sections}
				multiple={multiple}
				defaultValue={defaultValue}
			/>
		</div>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		open: { label: 'open at first', hint: 'the panels are there before the reader asks' },
		multiple: { label: 'multiple', hint: 'several panels open at once, for a set of references' },
	},
	hidden: [],
	props: { open: false },
	Stage,
	usage: (props) => {
		const defaultValue = defaultValueOf(props);

		return lines(
			'const sections = [',
			'  {',
			`    value: 'sessions',`,
			`    title: 'Session lifetime',`,
			`    content: 'Access tokens live 15 minutes; refresh tokens 30 days.',`,
			'  },',
			'  {',
			`    value: 'webhooks',`,
			`    title: 'Webhooks',`,
			`    content: 'https://example.com/hooks/lumo',`,
			'  },',
			'  {',
			`    value: 'danger',`,
			`    title: 'Delete workspace',`,
			`    content: 'This cannot be undone.',`,
			'  },',
			'];',
			'',
			'return (',
			'  <Accordion',
			'    items={sections}',
			defaultValue.length > 0 && `    defaultValue={${JSON.stringify(defaultValue)}}`,
			onOf({ props, key: 'multiple' }) && '    multiple',
			'  />',
			');',
		);
	},
};

export default demo;
