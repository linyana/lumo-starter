import { Search } from 'lucide-react';
import { Button, type ButtonColor, type ButtonSize, type ButtonVariant } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf, textOf } from './util';

const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Button
			variant={(props.variant as ButtonVariant) ?? 'primary'}
			size={(props.size as ButtonSize) ?? 'md'}
			color={(props.color as ButtonColor) ?? 'neutral'}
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
			options: ['primary', 'secondary', 'outline', 'ghost', 'link', 'destructive'],
			hint: 'primary is the action the view is about; each tier down reads quieter',
		},
		size: {
			kind: 'choice',
			options: ['xs', 'sm', 'md', 'lg'],
			hint: 'md is 36 tall; type follows',
		},
		color: {
			kind: 'choice',
			options: ['neutral', 'destructive'],
			hint: 'destructive for the irreversible',
		},
		icon: { hint: 'a leading glyph; the spinner takes its slot while loading' },
		loading: { hint: 'the label holds its width, the spinner takes its place' },
		disabled: { hint: 'half opacity, still announced' },
	},
	hidden: [],
	props: { variant: 'primary', size: 'md', color: 'neutral', icon: true },
	text: { title: 'Label', placeholder: 'Save changes' },
	Stage,
	usage: (props) => {
		const on = (key: string) => onOf({ props, key });

		return lines(
			'<Button',
			`  variant=${JSON.stringify(props.variant)}`,
			`  size=${JSON.stringify(props.size)}`,
			`  color=${JSON.stringify(props.color)}`,
			on('icon') && '  icon={<Search />}',
			on('loading') && '  loading',
			on('disabled') && '  disabled',
			'>',
			`  ${textOf({ props, own: 'Save changes' })}`,
			'</Button>',
		);
	},
};

export default demo;
