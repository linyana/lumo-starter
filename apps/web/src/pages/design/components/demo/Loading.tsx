import { ControlSpinner } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf } from './util';

const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
			<ControlSpinner size={on('large') ? '1.5em' : '1em'} />
			{on('saving') && 'Saving…'}
		</span>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		large: { label: 'size', hint: '1.5em · a spinner that matches the text beside it' },
		saving: { label: 'words', hint: 'a label beside the mark, where the wait is long' },
	},
	hidden: [],
	props: { saving: true },
	Stage,
	usage: (props) => {
		const spinner = `<ControlSpinner${onOf({ props, key: 'large' }) ? ' size="1.5em"' : ''} />`;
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
