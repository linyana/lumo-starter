import { Avatar } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf } from './util';

type Size = 'sm' | 'md' | 'lg';
type Shape = 'circle' | 'square';

const photo =
	'data:image/svg+xml;utf8,' +
	encodeURIComponent(
		'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#d6d3d1"/><circle cx="32" cy="24" r="11" fill="#78716c"/><path d="M8 64c2-14 11-20 24-20s22 6 24 20z" fill="#78716c"/></svg>',
	);

const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Avatar
			alt={on('initials') ? 'Rik Li' : 'Lumo'}
			size={(props.size as Size) ?? 'md'}
			shape={(props.shape as Shape) ?? 'circle'}
			src={on('photo') ? photo : undefined}
		/>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		size: choices(['sm', 'md', 'lg'], '32 is md; the fallback type follows the size'),
		shape: choices(['circle', 'square'], 'square for an organisation or a bot, not a person'),
		photo: { label: 'photo', hint: 'src: the image covers the fallback once it loads' },
		initials: { label: 'initials', hint: 'fallback: two words of alt, two letters' },
	},
	hidden: [],
	props: { size: 'md', shape: 'circle', photo: true, initials: true },
	Stage,
	usage: (props) =>
		lines(
			'return (',
			'  <Avatar',
			`    alt=${JSON.stringify(onOf({ props, key: 'initials' }) ? 'Rik Li' : 'Lumo')}`,
			props.size !== undefined && props.size !== 'md' && `    size=${JSON.stringify(props.size)}`,
			props.shape !== undefined &&
				props.shape !== 'circle' &&
				`    shape=${JSON.stringify(props.shape)}`,
			onOf({ props, key: 'photo' }) && '    src="/logo.svg"',
			'  />',
			');',
		),
};

export default demo;
