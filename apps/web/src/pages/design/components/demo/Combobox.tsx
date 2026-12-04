import { useState } from 'react';
import { Combobox } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf } from './util';

type Size = 'sm' | 'md' | 'lg';
type List = 'cities' | 'empty' | 'loading';

const cities = ['Amsterdam', 'Austin', 'Berlin', 'Copenhagen', 'Lisbon', 'Milan', 'Tokyo'];

const sources: Record<List, { items: string[]; empty?: string }> = {
	cities: { items: cities },
	empty: { items: [], empty: '' },
	loading: { items: [], empty: 'Loading tokens…' },
};

const Specimen = ({ props }: { props: DemoProps }) => {
	const [value, setValue] = useState<string | null>('Berlin');
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);
	const source = sources[(props.list as List) ?? 'cities'];

	return (
		<Combobox
			items={source.items}
			value={value}
			onChange={setValue}
			placeholder="Where are you based?"
			size={(props.size as Size) ?? 'md'}
			loading={on('loading')}
			disabled={on('disabled')}
			empty={source.empty}
		/>
	);
};

const Stage = ({ props }: { props: DemoProps }) => (
	<div className="w-full max-w-sm">
		<Specimen props={props} />
	</div>
);

const demo: Demo = {
	overview: 'regular',
	controls: {
		list: choices(
			['cities', 'empty', 'loading'],
			'empty: nothing matches; loading: the list arrives',
		),
		size: choices(['sm', 'md', 'lg'], 'the field and the popup share the ladder'),
		loading: { label: 'loading', hint: 'a spinner; the field reads but no list opens' },
		disabled: { label: 'disabled', hint: 'nothing opens, nothing is typed' },
	},
	hidden: [],
	props: { list: 'cities', size: 'md' },
	Stage,
	usage: (props) => {
		const loading = onOf({ props, key: 'loading' });
		const empty = props.list === 'empty';

		return lines(
			`const cities = ['Amsterdam', 'Austin', 'Berlin', 'Copenhagen', 'Lisbon', 'Milan', 'Tokyo'];`,
			'',
			"const [city, setCity] = useState<string | null>('Berlin');",
			'',
			'<Combobox',
			`  items={${empty || loading ? '[]' : 'cities'}}`,
			'  value={city}',
			'  onChange={setCity}',
			'  placeholder="Where are you based?"',
			`  size=${JSON.stringify(props.size)}`,
			loading && '  loading',
			onOf({ props, key: 'disabled' }) && '  disabled',
			empty && '  empty=""',
			loading && '  empty="Loading tokens…"',
			'/>',
		);
	},
};

export default demo;
