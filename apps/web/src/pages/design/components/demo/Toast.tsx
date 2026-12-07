import { useId, useState } from 'react';
import { Button, Input, useToast } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { choices } from './choice';
import { lines, onOf } from './util';

const kinds = ['success', 'info', 'warning', 'error', 'loading'] as const;

const kindOf = (props: DemoProps) => kinds.find((kind) => kind === props.kind) ?? 'success';

const Specimen = ({ props }: { props: DemoProps }) => {
	const toast = useToast<{ specimenId?: string }>();
	const specimenId = useId();
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [shown, setShown] = useState(0);
	const on = (key: string) => onOf({ props, key });

	const show = () => {
		toast.add({
			data: { specimenId },
			title: title === '' ? 'Invite sent' : title,
			description: on('description')
				? description === ''
					? 'Mori will get an email in a moment.'
					: description
				: undefined,
			type: kindOf(props),
			actionProps: on('action')
				? { children: 'Undo', onClick: () => toast.add({ title: 'Undone', data: { specimenId } }) }
				: undefined,
		});
		setShown((count) => count + 1);
	};

	const close = () => {
		const last = toast.toasts.find(
			(item) => item.data?.specimenId === specimenId && item.transitionStatus !== 'ending',
		);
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
		kind: choices(kinds, 'the glyph and the tone of the title'),
		description: { label: 'description', hint: 'the second line, for what a title cannot say' },
		action: { label: 'action', hint: 'one press that undoes what the toast reports' },
	},
	hidden: [],
	props: { kind: 'success', description: true, action: true },
	Stage,
	usage: (props) => {
		const description = onOf({ props, key: 'description' });
		const action = onOf({ props, key: 'action' });

		return lines(
			'// Render this component beneath the ToastProvider in App.',
			'const toast = useToast();',
			'',
			'const showToast = () => {',
			'  toast.add({',
			"    title: 'Invite sent',",
			description && "    description: 'Mori will get an email in a moment.',",
			`    type: '${kindOf(props)}',`,
			action && '    actionProps: {',
			action && "      children: 'Undo',",
			action && "      onClick: () => toast.add({ title: 'Undone' }),",
			action && '    },',
			'  });',
			'};',
			'',
			'return <Button size="sm" onClick={showToast}>Show a toast</Button>;',
		);
	},
};

export default demo;
