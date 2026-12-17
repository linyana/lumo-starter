import { useState } from 'react';
import { Button, Dialog, Field, Input } from '@/components';
import type { DemoProps } from '../../../registry';
import { lines, onOf, textOf } from '../../util';

type NameDialogContent = {
	label: string;
	description: string;
	bodyNote?: string;
	action: string;
};

type NameDialogProps = NameDialogContent & { props: DemoProps };

export const NameDialog = ({ props, label, description, bodyNote, action }: NameDialogProps) => {
	const on = (key: string) => onOf({ props, key });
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
				<Field label="Name">
					<Input
						value={draft}
						onChange={(event) => setDraft(event.target.value)}
						clearable={on('clearable')}
					/>
				</Field>
				{bodyNote !== undefined && on('body') && (
					<p className="text-xs text-muted-foreground">{bodyNote}</p>
				)}
			</div>
		</Dialog>
	);
};

export const dialogCode = ({ props, label, description, bodyNote, action }: NameDialogProps) => {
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
		'    <Field label="Name">',
		'      <Input',
		footer ? '        value={draft}' : '        defaultValue="Lumo"',
		footer && '        onChange={(event) => setDraft(event.target.value)}',
		on('clearable') && '        clearable',
		'      />',
		'    </Field>',
		bodyNote !== undefined && on('body') && `    <p>{${JSON.stringify(bodyNote)}}</p>`,
		'  </Dialog>',
		');',
	);
};
