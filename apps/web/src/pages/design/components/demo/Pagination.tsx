import { useState } from 'react';
import { Pagination } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf } from './util';

const Stage = ({ props }: { props: DemoProps }) => {
	const [page, setPage] = useState(4);
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Pagination
			page={page}
			pageCount={24}
			size={(props.size as 'md') ?? 'md'}
			firstLast={on('firstLast')}
			jump={on('jump')}
			range={on('range')}
			busy={on('busy')}
			onPageChange={setPage}
		/>
	);
};

const demo: Demo = {
	overview: 'regular',
	controls: {
		size: choices(['sm', 'md', 'lg'], 'the number and the arrow share the ladder'),
		firstLast: { label: 'firstLast', hint: 'jumps to either end, for a list long enough to leave' },
		jump: { label: 'jump', hint: 'a typed page, for the middle of a long list' },
		range: { label: 'range', hint: 'the count of what is shown, leading the row' },
		busy: { label: 'busy', hint: 'while the next page loads, the row holds its place' },
	},
	hidden: [],
	props: { size: 'md' },
	Stage,
	usage: (props) =>
		lines(
			`const [page, setPage] = useState(4);`,
			'',
			`<Pagination`,
			`  size=${JSON.stringify(props.size)}`,
			`  page={page}`,
			`  pageCount={24}`,
			`  onPageChange={setPage}`,
			onOf({ props, key: 'range' }) && `  range`,
			onOf({ props, key: 'jump' }) && `  jump`,
			onOf({ props, key: 'firstLast' }) && `  firstLast`,
			onOf({ props, key: 'busy' }) && `  busy`,
			`/>`,
		),
};

export default demo;
