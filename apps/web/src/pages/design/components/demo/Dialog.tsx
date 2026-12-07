import { useId, useState } from 'react';
import { Button, Dialog, Input } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, onOf, textOf } from './util';

const Rename = ({ props }: { props: DemoProps }) => (
	<WorkspaceDialog
		props={props}
		label="Rename workspace"
		description="The new name shows everywhere, at once."
		action="Save"
	/>
);

const Settings = ({ props }: { props: DemoProps }) => (
	<WorkspaceDialog
		props={props}
		label="Workspace settings"
		description="Name, region, and who may invite."
		action="Apply"
	/>
);

const WorkspaceDialog = ({
	props,
	label,
	description,
	action,
}: {
	props: DemoProps;
	label: string;
	description: string;
	action: string;
}) => {
	const on = (key: string) => onOf({ props, key });
	const id = useId();
	const [open, setOpen] = useState(false);
	const [name, setName] = useState('Lumo');
	const [draft, setDraft] = useState(name);

	return (
		<Dialog
			open={open}
			onOpenChange={(next) => {
				if (next) setDraft(name);
				setOpen(next);
			}}
			title={textOf({ props, own: label })}
			description={on('description') ? description : undefined}
			closeButton={on('closable')}
			footer={
				on('footer') ? (
					<>
						<Button variant="ghost" onClick={() => setOpen(false)}>
							Cancel
						</Button>
						<Button
							onClick={() => {
								setName(draft);
								setOpen(false);
							}}
						>
							{action}
						</Button>
					</>
				) : undefined
			}
			trigger={<Button variant="outline">{label}</Button>}
		>
			<div className="space-y-1.5">
				<label htmlFor={id} className="text-sm font-medium">
					Name
				</label>
				<Input
					id={id}
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					clearable={on('clearable')}
				/>
				{on('body') && (
					<p className="text-xs text-muted-foreground">
						Renaming changes every link and invite that carries it.
					</p>
				)}
			</div>
		</Dialog>
	);
};

const dialogCode = ({
	props,
	label,
	description,
	action,
}: {
	props: DemoProps;
	label: string;
	description: string;
	action: string;
}) => {
	const on = (key: string) => onOf({ props, key });
	const footer = on('footer');

	return lines(
		footer && 'const [open, setOpen] = useState(false);',
		footer && "const [name, setName] = useState('Lumo');",
		footer && 'const [draft, setDraft] = useState(name);',
		footer && '',
		'return (',
		'  <Dialog',
		footer && '    open={open}',
		footer && '    onOpenChange={(next) => {',
		footer && '      if (next) setDraft(name);',
		footer && '      setOpen(next);',
		footer && '    }}',
		`    title={${JSON.stringify(textOf({ props, own: label }))}}`,
		on('description') && `    description={${JSON.stringify(description)}}`,
		!on('closable') && '    closeButton={false}',
		`    trigger={<Button variant="outline">${label}</Button>}`,
		footer && '    footer={',
		footer && '      <>',
		footer && '        <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>',
		footer && '        <Button onClick={() => {',
		footer && '          setName(draft);',
		footer && '          setOpen(false);',
		footer && `        }}>${action}</Button>`,
		footer && '      </>',
		footer && '    }',
		'  >',
		'    <Input',
		'      aria-label="Name"',
		footer ? '      value={draft}' : '      defaultValue="Lumo"',
		footer && '      onChange={(event) => setDraft(event.target.value)}',
		on('clearable') && '      clearable',
		'    />',
		on('body') && '    <p>Renaming changes every link and invite that carries it.</p>',
		'  </Dialog>',
		');',
	);
};

const renameCode = (props: DemoProps) =>
	dialogCode({
		props,
		label: 'Rename workspace',
		description: 'The new name shows everywhere, at once.',
		action: 'Save',
	});

const demo: Demo = {
	overview: 'compact',
	controls: {
		description: { label: 'description', hint: 'one line under the title' },
		body: { label: 'body', hint: 'the sentence about what renaming touches' },
		footer: { label: 'footer', hint: 'the actions at the bottom of the panel' },
		closable: { label: 'closable', hint: 'the close button in the panel corner' },
		clearable: { label: 'clearable', hint: 'the name field offers a clear button' },
	},
	hidden: [],
	props: { description: true, body: true, footer: true, closable: true },
	text: { title: 'Title', placeholder: 'Rename workspace' },
	Stage: Rename,
	scenarios: [
		{
			title: 'Renaming a workspace',
			note: 'the trigger a page writes, and the panel it opens',
			code: renameCode,
			props: { description: true, body: true, footer: true, closable: true },
			render: ({ props }) => <Rename props={props} />,
		},
		{
			title: 'Workspace settings',
			note: 'the same element for a longer form, opened from the toolbar',
			code: (props) =>
				dialogCode({
					props,
					label: 'Workspace settings',
					description: 'Name, region, and who may invite.',
					action: 'Apply',
				}),
			props: { description: true, footer: true, closable: true, body: false },
			render: ({ props }) => <Settings props={props} />,
		},
	],
	usage: renameCode,
};

export default demo;
