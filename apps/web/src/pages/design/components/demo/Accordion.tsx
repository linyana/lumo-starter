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

const Specimen = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Accordion
			multiple={on('multiple')}
			defaultValue={on('open') ? ['sessions', 'webhooks'] : []}
			items={sections}
		/>
	);
};

// The frame, and the remount that resets an uncontrolled accordion when a switch changes, are the
// demo's own: they stand here beside the switches, not inside the usage a reader copies.
const Stage = ({ props }: { props: DemoProps }) => (
	<div key={onOf({ props, key: 'open' }) ? 'open' : 'shut'} className="w-full max-w-sm">
		<Specimen props={props} />
	</div>
);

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
