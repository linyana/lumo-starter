import { Bold } from 'lucide-react';
import { useState } from 'react';
import { Toggle } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf } from './util';

const Stage = ({ props }: { props: DemoProps }) => {
	const [pressed, setPressed] = useState(true);
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Toggle
			pressed={pressed}
			onPressedChange={setPressed}
			variant={on('outline') ? 'outline' : 'ghost'}
			loading={on('loading')}
			disabled={on('disabled')}
			aria-label="Bold"
		>
			{on('icon') && <Bold />}
			{on('label') ? 'Bold' : undefined}
		</Toggle>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		outline: { label: 'outline', hint: 'an edge, where it sits on a white panel' },
		icon: { label: 'icon', hint: 'a toolbar button: one icon, the name in aria-label' },
		label: { label: 'label', hint: 'a word beside the glyph, for a wider target' },
		loading: { label: 'loading', hint: 'the label gives way to a spinner while it saves' },
		disabled: { label: 'disabled', hint: 'half opacity, never focusable' },
	},
	hidden: [],
	props: { icon: true },
	Stage,
	usage: (props) =>
		lines(
			'const [bold, setBold] = useState(true);',
			'',
			'return (',
			'  <Toggle',
			'    pressed={bold}',
			'    onPressedChange={setBold}',
			onOf({ props, key: 'outline' }) && '    variant="outline"',
			onOf({ props, key: 'loading' }) && '    loading',
			onOf({ props, key: 'disabled' }) && '    disabled',
			'    aria-label="Bold"',
			'  >',
			onOf({ props, key: 'icon' }) && '    <Bold />',
			onOf({ props, key: 'label' }) && '    Bold',
			'  </Toggle>',
			');',
		),
};

export default demo;
