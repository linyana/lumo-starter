import { useState } from 'react';
import { Tabs } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { choices } from '../../choice';
import { lines, offOf, onOf } from '../../util';

type Variant = 'rounded' | 'pill' | 'square' | 'point';

const tabs = [
	{ value: 'overview', label: 'Overview', content: null },
	{ value: 'activity', label: 'Activity', content: null },
	{ value: 'settings', label: 'Settings', content: null },
];

const variantOf = (props: DemoProps) => (props.variant as Variant) ?? 'rounded';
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
		stretch: { label: 'stretch', hint: 'the track fills its column instead of hugging its tabs' },
	},
	props: { variant: 'rounded' },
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
			onOf({ props, key: 'stretch' }) && '    className="w-full"',
			onOf({ props, key: 'stretch' }) &&
				`    classNames={{ list: '${stretchSlots.list}', tab: '${stretchSlots.tab}' }}`,
			'  />',
			');',
		),
};

export default demo;
