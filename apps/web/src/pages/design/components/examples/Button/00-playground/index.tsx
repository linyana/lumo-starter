import { Search } from 'lucide-react';
import { Button, type ButtonColor, type ButtonSize, type ButtonVariant } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { lines, onOf, textOf } from '../../util';

const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => onOf({ props, key });

	return (
		<Button
			variant={(props.variant as ButtonVariant) ?? 'default'}
			size={props.size as ButtonSize | undefined}
			color={props.color as ButtonColor | undefined}
			icon={on('icon') ? <Search /> : undefined}
			loading={on('loading')}
			disabled={on('disabled')}
		>
			{textOf({ props, own: 'Save changes' })}
		</Button>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		variant: {
			kind: 'choice',
			options: ['default', 'secondary', 'outline', 'ghost', 'link'],
			hint: 'default is the action the view is about; each tier down reads quieter',
		},
		color: {
			kind: 'choice',
			options: ['destructive', 'muted'],
			unset: 'none',
			hint: 'destructive for the irreversible, muted for quiet inline actions; none sends nothing and the variant decides',
		},
		size: {
			kind: 'choice',
			options: ['2xs', 'xs', 'sm', 'md', 'lg'],
			hint: '2xs is the compact inline action; xs to lg step up the height and text scale',
		},
		icon: { hint: 'a leading glyph; the spinner takes its slot while loading' },
		loading: { hint: 'the label holds its width, the spinner takes its place' },
		disabled: { hint: 'half opacity, still announced' },
	},
	props: { variant: 'default', size: 'md', icon: true },
	text: { title: 'Label', placeholder: 'Save changes' },
	Stage,
	usage: (props) => {
		const on = (key: string) => onOf({ props, key });

		return lines(
			'return (',
			'  <Button',
			props.variant !== undefined &&
				props.variant !== 'default' &&
				`    variant=${JSON.stringify(props.variant)}`,
			typeof props.color === 'string' && `    color=${JSON.stringify(props.color)}`,
			typeof props.size === 'string' &&
				props.size !== 'md' &&
				`    size=${JSON.stringify(props.size)}`,
			on('icon') && '    icon={<Search />}',
			on('loading') && '    loading',
			on('disabled') && '    disabled',
			'  >',
			`    {${JSON.stringify(textOf({ props, own: 'Save changes' }))}}`,
			'  </Button>',
			');',
		);
	},
};

export default demo;
