import { Separator } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf } from './util';

const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	if (on('list')) {
		return (
			<div className="w-full max-w-sm rounded-lg border border-border-soft bg-card px-4">
				{['Created', 'Updated', 'Deleted'].map((word, index) => (
					<div key={word}>
						{index > 0 && <Separator />}
						<p className="py-2.5 text-sm">{word}</p>
					</div>
				))}
			</div>
		);
	}

	return (
		<div className="flex h-24 items-center gap-4 text-sm">
			<span>before</span>
			<Separator orientation="vertical" />
			<span>after</span>
		</div>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		list: { label: 'between rows', hint: 'a rule that separates, between siblings that touch' },
	},
	hidden: [],
	props: {},
	Stage,
	usage: (props) =>
		onOf({ props, key: 'list' })
			? lines(
					`<div className="divide-y divide-border">`,
					`  <p>Created</p>`,
					`  <Separator />`,
					`  <p>Updated</p>`,
					`</div>`,
				)
			: lines(
					`<div className="flex h-24 items-center gap-4">`,
					`  <span>before</span>`,
					`  <Separator orientation="vertical" />`,
					`  <span>after</span>`,
					`</div>`,
				),
};

export default demo;
