import { ControlSpinner } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { lines, offOf, onOf } from '../../util';

const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
			<ControlSpinner />
			{on('saving') && 'Saving…'}
		</span>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		saving: { label: 'words', hint: 'a label beside the mark, where the wait is long' },
	},
	props: { saving: true },
	Stage,
	usage: (props) => {
		const spinner = '<ControlSpinner />';
		if (!onOf({ props, key: 'saving' })) return `return ${spinner};`;

		return lines(
			'return (',
			'  <span className="inline-flex items-center gap-2">',
			`    ${spinner}`,
			'    Saving…',
			'  </span>',
			');',
		);
	},
};

export default demo;
