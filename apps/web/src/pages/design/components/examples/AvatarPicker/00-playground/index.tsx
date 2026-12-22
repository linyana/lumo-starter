import { randomAvatarDescriptor } from '@lumo/shared';
import { useState } from 'react';
import { AvatarPicker } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { choices } from '../../choice';
import { lines, onOf } from '../../util';

type Shape = 'circle' | 'square';

const Stage = ({ props }: { props: DemoProps }) => {
	const [value, setValue] = useState(() => randomAvatarDescriptor());

	return (
		<AvatarPicker
			shape={(props.shape as Shape) ?? 'circle'}
			loading={onOf({ props, key: 'loading' })}
			value={value}
			onChange={setValue}
		/>
	);
};

const demo: Demo = {
	overview: 'regular',
	controls: {
		shape: choices(['circle', 'square'], 'circle for a person, square for a workspace'),
		loading: { label: 'loading', hint: 'a save in flight; the grid locks behind a spinner' },
	},
	props: { shape: 'circle' },
	Stage,
	usage: (props) =>
		lines(
			"import { randomAvatarDescriptor } from '@lumo/shared';",
			"import { useState } from 'react';",
			"import { AvatarPicker } from '@/components';",
			'',
			'const [avatar, setAvatar] = useState(() => randomAvatarDescriptor());',
			'',
			'return (',
			'  <AvatarPicker',
			props.shape !== undefined &&
				props.shape !== 'circle' &&
				`    shape=${JSON.stringify(props.shape)}`,
			onOf({ props, key: 'loading' }) && '    loading',
			'    value={avatar}',
			'    onChange={setAvatar}',
			'  />',
			');',
		),
};

export default demo;
