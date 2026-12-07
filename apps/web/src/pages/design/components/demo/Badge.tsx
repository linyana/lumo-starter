import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Badge, Button, Input } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, textOf } from './util';

type Emphasis = 'solid' | 'soft' | 'outline' | 'ghost';
type Color = 'primary' | 'neutral' | 'success' | 'warning' | 'info' | 'destructive';

const files = ['lumo-tokens.zip', 'brand.png', 'schema.sql'];

const Specimen = ({ props }: { props: DemoProps }) => {
	const [name, setName] = useState('');
	const uploaded = files.filter((file) => file.toLowerCase().includes(name.toLowerCase()));

	return (
		<>
			<Badge variant={props.variant as Emphasis} color={props.color as Color}>
				{textOf({ props, own: 'Live' })}
			</Badge>
			<div className="relative w-full">
				<Input
					value={name}
					onChange={(event) => setName(event.target.value)}
					placeholder="Search attachments"
					aria-label="Search attachments"
					clearable
					className="pe-16"
				/>
				<Badge
					variant={props.variant as Emphasis}
					color={props.color as Color}
					className="pointer-events-none absolute inset-e-9 top-1/2 -translate-y-1/2"
				>
					{uploaded.length}
				</Badge>
			</div>
			<div className="flex w-full flex-wrap items-center gap-2">
				{uploaded.map((file) => (
					<Badge key={file} variant={props.variant as Emphasis} color={props.color as Color}>
						{file}
					</Badge>
				))}
				<Button variant="ghost" size="sm" icon={<Plus />}>
					Add
				</Button>
			</div>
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
	hidden: [],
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
