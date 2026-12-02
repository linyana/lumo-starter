import { useState } from 'react';
import { Tabs } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf } from './util';

type Variant = 'rounded' | 'pill' | 'square' | 'point';
type Size = 'sm' | 'md' | 'lg';

const tabs = [
	{ value: 'overview', label: 'Overview' },
	{ value: 'activity', label: 'Activity' },
	{ value: 'settings', label: 'Settings' },
];

const Stage = ({ props }: { props: DemoProps }) => {
	const [value, setValue] = useState('overview');
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<div className={on('stretch') ? 'w-full max-w-md' : 'w-auto'}>
			<Tabs
				items={tabs.map((tab) => ({ ...tab, content: null }))}
				value={value}
				onChange={setValue}
				variant={(props.variant as Variant) ?? 'rounded'}
				size={(props.size as Size) ?? 'md'}
				classNames={{ panel: 'hidden' }}
			/>
		</div>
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
			`  { value: 'overview', label: 'Overview', content: <Overview /> },`,
			`  { value: 'activity', label: 'Activity', content: <Activity /> },`,
			`  { value: 'settings', label: 'Settings', content: <Settings /> },`,
			'];',
			'',
			"const [tab, setTab] = useState('overview');",
			'',
			`<div className="${onOf({ props, key: 'stretch' }) ? 'w-full max-w-md' : 'w-auto'}">`,
			'  <Tabs',
			'    items={tabs}',
			'    value={tab}',
			'    onChange={setTab}',
			`    variant=${JSON.stringify(props.variant)}`,
			`    size=${JSON.stringify(props.size)}`,
			'  />',
			'</div>',
		),
};

export default demo;
