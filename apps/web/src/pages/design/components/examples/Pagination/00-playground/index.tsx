import { useState } from 'react';
import { Pagination } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { lines, onOf } from '../../util';

const rangeData = { total: 240, pageSize: 10 };

const Stage = ({ props }: { props: DemoProps }) => {
	const [page, setPage] = useState(4);
	const range = onOf({ props, key: 'range' });

	return (
		<Pagination
			page={page}
			{...(range ? rangeData : { pageCount: 24 })}
			firstLast={onOf({ props, key: 'firstLast' })}
			jump={onOf({ props, key: 'jump' })}
			range={range}
			busy={onOf({ props, key: 'busy' })}
			className="justify-center"
			onPageChange={setPage}
		/>
	);
};

const demo: Demo = {
	overview: 'regular',
	controls: {
		firstLast: { label: 'firstLast', hint: 'jumps to either end, for a list long enough to leave' },
		jump: { label: 'jump', hint: 'a typed page, for the middle of a long list' },
		range: { label: 'range', hint: 'the count of what is shown, leading the row' },
		busy: { label: 'busy', hint: 'while the next page loads, the row holds its place' },
	},
	props: {},
	Stage,
	usage: (props) => {
		const range = onOf({ props, key: 'range' });

		return lines(
			'const [page, setPage] = useState(4);',
			'',
			'return (',
			'  <Pagination',
			'    page={page}',
			range ? `    total={${rangeData.total}}` : '    pageCount={24}',
			range && `    pageSize={${rangeData.pageSize}}`,
			range && '    range',
			onOf({ props, key: 'jump' }) && '    jump',
			onOf({ props, key: 'firstLast' }) && '    firstLast',
			onOf({ props, key: 'busy' }) && '    busy',
			'    onPageChange={setPage}',
			'  />',
			');',
		);
	},
};

export default demo;
