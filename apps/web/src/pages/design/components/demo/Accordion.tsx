import { Accordion } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf } from './util';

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

const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);
	const openAtFirst = on('open');

	return (
		<div className="w-full max-w-sm">
			<Accordion
				key={openAtFirst ? 'open' : 'shut'}
				multiple={on('multiple')}
				defaultValue={openAtFirst ? ['sessions', 'webhooks'] : []}
				items={sections}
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
	usage: (props) =>
		lines(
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
			'<Accordion',
			'  items={sections}',
			onOf({ props, key: 'open' }) && "  defaultValue={['sessions', 'webhooks']}",
			onOf({ props, key: 'multiple' }) && '  multiple',
			'/>',
		),
};

export default demo;
