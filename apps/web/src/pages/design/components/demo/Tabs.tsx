import { useState } from 'react';
import { Tabs } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf } from './util';

type Variant = 'rounded' | 'pill' | 'square' | 'point';
type Size = 'sm' | 'md' | 'lg';

const tabs = [
	{ value: 'overview', label: 'Overview', content: null },
	{ value: 'activity', label: 'Activity', content: null },
	{ value: 'settings', label: 'Settings', content: null },
];

const variantOf = (props: DemoProps) => (props.variant as Variant) ?? 'rounded';
const sizeOf = (props: DemoProps) => (props.size as Size) ?? 'md';
const stretchSlots = { list: 'w-full', tab: 'flex-1' };

const Stage = ({ props }: { props: DemoProps }) => {
	const [value, setValue] = useState('overview');
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Tabs
			items={tabs}
			value={value}
			onChange={setValue}
			variant={variantOf(props)}
			size={sizeOf(props)}
			className={on('stretch') ? 'w-full max-w-md' : undefined}
			classNames={{ panel: 'hidden', ...(on('stretch') ? stretchSlots : {}) }}
		/>
	);
};

const demo: Demo = {
	overview: 'regular',
	controls: {
		variant: choices(
			['rounded', 'pill', 'square', 'point'],
			'rounded cards the open tab; square puts a rule under it',
		),
		size: choices(['sm', 'md', 'lg'], '32 is md; the indicator follows'),
		stretch: { label: 'stretch', hint: 'the track fills its column instead of hugging its tabs' },
	},
	hidden: [],
	props: { variant: 'rounded', size: 'md' },
	Stage,
	usage: (props) =>
		lines(
			'const tabs = [',
			"  { value: 'overview', label: 'Overview', content: 'Workspace overview' },",
			"  { value: 'activity', label: 'Activity', content: 'Recent activity' },",
			"  { value: 'settings', label: 'Settings', content: 'Workspace settings' },",
			'];',
			'',
			'return (',
			'  <Tabs',
			'    items={tabs}',
			variantOf(props) !== 'rounded' && `    variant="${variantOf(props)}"`,
			sizeOf(props) !== 'md' && `    size="${sizeOf(props)}"`,
			onOf({ props, key: 'stretch' }) && '    className="w-full"',
			onOf({ props, key: 'stretch' }) &&
				`    classNames={{ list: '${stretchSlots.list}', tab: '${stretchSlots.tab}' }}`,
			'  />',
			');',
		),
};

export default demo;
