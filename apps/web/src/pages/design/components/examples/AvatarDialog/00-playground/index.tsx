import { randomAvatarDescriptor } from '@lumo/shared';
import { useState } from 'react';
import { AvatarDialog } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { choices } from '../../choice';
import { lines } from '../../util';

type Shape = 'circle' | 'square';

const Stage = ({ props }: { props: DemoProps }) => {
	const [value, setValue] = useState(() => randomAvatarDescriptor());

	return (
		<AvatarDialog
			shape={(props.shape as Shape) ?? 'circle'}
			title="Profile avatar"
			description="Pick a preset or shuffle for a new set."
			value={value}
			onChange={setValue}
		/>
	);
};

const demo: Demo = {
	overview: 'compact',
	note: 'Hover the avatar for the edit icon; clicking it opens the picker in a dialog.',
	controls: {
		shape: choices(['circle', 'square'], 'circle for a person, square for a workspace'),
	},
	props: { shape: 'circle' },
	Stage,
	usage: (props) =>
		lines(
			"import { randomAvatarDescriptor } from '@lumo/shared';",
			"import { useState } from 'react';",
			"import { AvatarDialog } from '@/components';",
			'',
			'const [avatar, setAvatar] = useState(() => randomAvatarDescriptor());',
			'',
			'return (',
			'  <AvatarDialog',
			'    title="Profile avatar"',
			'    description="Pick a preset or shuffle for a new set."',
			props.shape !== undefined &&
				props.shape !== 'circle' &&
				`    shape=${JSON.stringify(props.shape)}`,
			'    value={avatar}',
			'    onChange={setAvatar}',
			'  />',
			');',
		),
};

export default demo;
