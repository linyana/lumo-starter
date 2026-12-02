import { Bold, Italic, Underline } from 'lucide-react';
import { useState } from 'react';
import { ToggleGroup } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf } from './util';

type Size = 'sm' | 'md' | 'lg';

const marks = [
	{ value: 'bold', label: 'Bold', icon: <Bold /> },
	{ value: 'italic', label: 'Italic', icon: <Italic /> },
	{ value: 'underline', label: 'Underline', icon: <Underline /> },
];

const Stage = ({ props }: { props: DemoProps }) => {
	const [value, setValue] = useState<string[]>(['bold']);
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<ToggleGroup
			items={marks.map((mark) => ({ ...mark, label: on('icon') ? undefined : mark.label }))}
			value={value}
			onChange={setValue}
			multiple={on('multiple')}
			variant={on('outline') ? 'outline' : 'ghost'}
			size={(props.size as Size) ?? 'md'}
			orientation={on('vertical') ? 'vertical' : 'horizontal'}
			loading={on('loading')}
			disabled={on('disabled')}
			aria-label="Text style"
		/>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		size: choices(['sm', 'md', 'lg'], 'the items share one ladder'),
		multiple: { label: 'multiple', hint: 'several answers at once, not one of a set' },
		outline: { label: 'outline', hint: 'an edge, where it sits on a white panel' },
		icon: { label: 'icon only', hint: 'the glyph takes the word’s place; the name is aria-label' },
		vertical: { label: 'vertical', hint: 'a stack, for a narrow rail' },
		loading: { label: 'loading', hint: 'a spinner after the items; pressed states hold' },
		disabled: { label: 'disabled', hint: 'the whole group, as one choice' },
	},
	hidden: [],
	props: { size: 'md' },
	Stage,
	usage: (props) =>
		lines(
			`const [marks, setMarks] = useState<string[]>(['bold']);`,
			'',
			`<ToggleGroup`,
			`  items={marks}`,
			`  value={marks}`,
			`  onChange={setMarks}`,
			`  size=${JSON.stringify(props.size)}`,
			onOf({ props, key: 'multiple' }) && `  multiple`,
			`  variant="${onOf({ props, key: 'outline' }) ? 'outline' : 'ghost'}"`,
			onOf({ props, key: 'vertical' }) && `  orientation="vertical"`,
			onOf({ props, key: 'loading' }) && `  loading`,
			onOf({ props, key: 'disabled' }) && `  disabled`,
			`  aria-label="Text style"`,
			`/>`,
		),
};

export default demo;
