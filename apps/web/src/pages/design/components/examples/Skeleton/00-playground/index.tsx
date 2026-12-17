import { Skeleton } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { choices } from '../../choice';
import { lines, offOf, onOf } from '../../util';

type Effect = 'shimmer' | 'pulse' | 'none';

const Specimen = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);
	const effect = props.effect as Effect;

	if (on('card')) {
		return (
			<div className="space-y-3 rounded-lg border border-border-soft bg-card p-4">
				<div className="flex items-center gap-3">
					<Skeleton effect={effect} className="size-9 rounded-full" />
					<div className="flex-1 space-y-1.5">
						<Skeleton effect={effect} className="h-3 w-24" />
						<Skeleton effect={effect} className="h-3 w-16" />
					</div>
				</div>
				<Skeleton effect={effect} className="h-3 w-full" />
				<Skeleton effect={effect} className="h-3 w-3/4" />
			</div>
		);
	}

	return (
		<div className="space-y-2">
			<Skeleton effect={effect} className="h-3 w-full" />
			<Skeleton effect={effect} className="h-3 w-2/3" />
			<Skeleton effect={effect} className="h-8 w-24 rounded-md" />
		</div>
	);
};

const Stage = ({ props }: { props: DemoProps }) => (
	<div className="w-full max-w-xs">
		<Specimen props={props} />
	</div>
);

const demo: Demo = {
	overview: 'compact',
	controls: {
		effect: choices(['shimmer', 'pulse', 'none'], 'shimmer reads as work; pulse reads as waiting'),
		card: { label: 'a whole block', hint: 'the shape the content will land in' },
	},
	props: { effect: 'shimmer' },
	Stage,
	usage: (props) => {
		const effect =
			props.effect === undefined || props.effect === 'shimmer'
				? ''
				: ` effect=${JSON.stringify(props.effect)}`;
		const card = onOf({ props, key: 'card' });

		return lines(
			'return (',
			'  <div className="space-y-2">',
			card && `    <Skeleton${effect} className="size-9 rounded-full" />`,
			`    <Skeleton${effect} className="h-3 w-full" />`,
			`    <Skeleton${effect} className="h-3 w-2/3" />`,
			!card && `    <Skeleton${effect} className="h-8 w-24 rounded-md" />`,
			'  </div>',
			');',
		);
	},
};

export default demo;
