import { ColorPicker, type ColorFormat, type ColorPickerProps } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { choices } from '../../choice';
import { lines, onOf } from '../../util';

const label = 'Accent color';
const customFormats: readonly ColorFormat[] = ['oklch', 'hex'];
const customPresets = ['#23395b', '#287271', '#e9c46a', '#e76f51'];
const options = ['Default', 'Custom', 'None'] as const;

function settingsOf(props: DemoProps): ColorPickerProps {
	return {
		formats:
			props.formats === 'Custom' ? customFormats : props.formats === 'None' ? null : undefined,
		presets:
			props.presets === 'Custom' ? customPresets : props.presets === 'None' ? null : undefined,
		alpha: onOf({ props, key: 'alpha' }),
		disabled: onOf({ props, key: 'disabled' }),
	};
}

const Stage = ({ props }: { props: DemoProps }) => (
	<ColorPicker label={label} {...settingsOf(props)} />
);

const listProp = ({ name, values }: { name: string; values: readonly string[] | null }) =>
	`    ${name}={${JSON.stringify(values)}}`;

const demo: Demo = {
	overview: 'compact',
	controls: {
		formats: choices(options, 'Show all formats, OKLCH and Hex only, or no dropdown.'),
		presets: choices(options, 'Show built-in swatches, a custom palette, or none.'),
		alpha: { hint: 'Allow editing the opacity.' },
		disabled: { hint: 'Show the current color without allowing edits.' },
	},
	props: { formats: 'Default', presets: 'Default', alpha: true, disabled: false },
	Stage,
	usage: (props) => {
		const { formats, presets, alpha, disabled } = settingsOf(props);
		return lines(
			'return (',
			'  <ColorPicker',
			`    label="${label}"`,
			formats !== undefined && listProp({ name: 'formats', values: formats }),
			presets !== undefined && listProp({ name: 'presets', values: presets }),
			alpha === true && '    alpha',
			disabled === true && '    disabled',
			'  />',
			');',
		);
	},
};

export default demo;
