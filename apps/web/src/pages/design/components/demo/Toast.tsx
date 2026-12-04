import { useState } from 'react';
import { Button, Input } from '@/components';
import { useToast } from '@/components/ui/feedback/toast';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, offOf, onOf } from './util';

type Kind = 'success' | 'error' | 'info' | 'warning' | 'loading' | undefined;

const Specimen = ({ props }: { props: DemoProps }) => {
	const toast = useToast();
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [shown, setShown] = useState(0);
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	const show = () => {
		toast.add({
			title: title === '' ? 'Invite sent' : title,
			description: on('description')
				? description === ''
					? 'Mori will get an email in a moment.'
					: description
				: undefined,
			type: props.kind as Kind,
			actionProps: on('action')
				? { children: 'Undo', onClick: () => toast.add({ title: 'Undone' }) }
				: undefined,
		});
		setShown((count) => count + 1);
	};

	const close = () => {
		const last = toast.toasts.at(-1);
		if (last !== undefined) toast.close(last.id);
	};

	return (
		<>
			<Input
				value={title}
				onChange={(event) => setTitle(event.target.value)}
				placeholder="Title"
				aria-label="Title"
			/>
			{on('description') && (
				<Input
					value={description}
					onChange={(event) => setDescription(event.target.value)}
					placeholder="Description"
					aria-label="Description"
				/>
			)}
			<div className="flex flex-wrap items-center gap-2">
				<Button size="sm" onClick={show}>
					Show a toast
				</Button>
				<Button size="sm" variant="ghost" onClick={close}>
					Close the last
				</Button>
				<span className="ms-auto text-xs text-muted-foreground">
					{shown === 0 ? 'nothing shown yet' : `${shown} shown`}
				</span>
			</div>
		</>
	);
};

const Stage = ({ props }: { props: DemoProps }) => (
	<div className="flex w-full max-w-sm flex-col gap-2">
		<Specimen props={props} />
	</div>
);

const demo: Demo = {
	overview: 'regular',
	overlay: true,
	controls: {
		kind: choices(
			['success', 'info', 'warning', 'error', 'loading'],
			'the glyph and the tone of the title',
		),
		description: { label: 'description', hint: 'the second line, for what a title cannot say' },
		action: { label: 'action', hint: 'one press that undoes what the toast reports' },
	},
	hidden: [],
	props: { kind: 'success', description: true, action: true },
	Stage,
	usage: (props) =>
		lines(
			`const toast = useToast();`,
			'',
			`toast.add({`,
			`  title: 'Invite sent',`,
			onOf({ props, key: 'description' }) &&
				`  description: 'Mori will get an email in a moment.',`,
			`  type: ${JSON.stringify(props.kind)},`,
			onOf({ props, key: 'action' }) && `  actionProps: { children: 'Undo', onClick: undo },`,
			`});`,
		),
};

export default demo;
