import { Badge } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { choices } from '../../choice';
import { lines, textOf } from '../../util';

type Emphasis = 'solid' | 'soft' | 'outline' | 'ghost';
type Color = 'primary' | 'neutral' | 'success' | 'warning' | 'info' | 'destructive';

const Specimen = ({ props }: { props: DemoProps }) => {
	return (
		<>
			<Badge variant={props.variant as Emphasis} color={props.color as Color}>
				{textOf({ props, own: 'Live' })}
			</Badge>
		</>
	);
};

const Stage = ({ props }: { props: DemoProps }) => (
	<div className="flex w-full max-w-sm flex-col items-center gap-3">
		<Specimen props={props} />
	</div>
);

const demo: Demo = {
	overview: 'regular',
	controls: {
		variant: choices(
			['soft', 'solid', 'outline', 'ghost'],
			'soft tints, solid fills, outline edges, ghost is the word alone',
		),
		color: choices(
			['success', 'primary', 'warning', 'info', 'destructive', 'neutral'],
			'one word per meaning',
		),
	},
	props: { variant: 'soft', color: 'success' },
	text: { title: 'Label', placeholder: 'Live' },
	Stage,
	usage: (props) => {
		const variant =
			props.variant === undefined || props.variant === 'solid'
				? ''
				: ` variant=${JSON.stringify(props.variant)}`;
		const color =
			props.color === undefined || props.color === 'primary'
				? ''
				: ` color=${JSON.stringify(props.color)}`;

		return lines(
			'return (',
			`  <Badge${variant}${color}>`,
			`    {${JSON.stringify(textOf({ props, own: 'Live' }))}}`,
			'  </Badge>',
			');',
		);
	},
};

export default demo;
