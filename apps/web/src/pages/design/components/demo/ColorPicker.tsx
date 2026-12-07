import { useState } from 'react';
import { ColorPicker } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, onOf } from './util';

const initialColor = '#4263eb';
const label = 'Accent color';

const Stage = ({ props }: { props: DemoProps }) => {
	const [color, setColor] = useState(initialColor);

	return (
		<ColorPicker
			label={label}
			value={color}
			onChange={setColor}
			alpha={onOf({ props, key: 'alpha' })}
			inline={onOf({ props, key: 'inline' })}
			disabled={onOf({ props, key: 'disabled' })}
		/>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		alpha: { hint: 'Adjust opacity in any of the four color formats.' },
		inline: { hint: 'Keep the palette visible instead of opening a popover.' },
		disabled: { hint: 'Show the current color without allowing edits.' },
	},
	hidden: [],
	props: { alpha: true, inline: false, disabled: false },
	Stage,
	usage: (props) =>
		lines(
			`const [color, setColor] = useState('${initialColor}');`,
			'',
			'return (',
			'  <ColorPicker',
			`    label="${label}"`,
			'    value={color}',
			'    onChange={setColor}',
			onOf({ props, key: 'alpha' }) && '    alpha',
			onOf({ props, key: 'inline' }) && '    inline',
			onOf({ props, key: 'disabled' }) && '    disabled',
			'  />',
			');',
		),
};

export default demo;
