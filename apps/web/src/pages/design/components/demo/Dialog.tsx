import { Button, Input } from '@/components';
import { Dialog } from '@/components/ui/overlay/dialog';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf, textOf } from './util';

const NameField = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<label className="block space-y-1.5">
			<span className="text-sm font-medium">Name</span>
			<Input defaultValue="Lumo" aria-label="Name" clearable={on('clearable')} />
			{on('body') && (
				<p className="text-xs text-muted-foreground">
					Renaming changes every link and invite that carries it.
				</p>
			)}
		</label>
	);
};

// The real dialog, opened by the same press a page writes: it is a specimen, not a picture of one.
// A press on its trigger opens it over the whole page, and the escape key closes it again.
const Rename = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Dialog
			key={String(on('closable'))}
			title={textOf({ props, own: 'Rename workspace' })}
			description={on('description') ? 'The new name shows everywhere, at once.' : undefined}
			closeButton={on('closable')}
			footer={
				on('footer') ? (
					<>
						<Button variant="ghost">Cancel</Button>
						<Button>Save</Button>
					</>
				) : undefined
			}
			trigger={<Button variant="outline">Rename workspace</Button>}
		>
			<NameField {...{ props }} />
		</Dialog>
	);
};

// The second case a page opens: the same element for a longer form, from the toolbar.
const Settings = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

	return (
		<Dialog
			title="Workspace settings"
			description={on('description') ? 'Name, region, and who may invite.' : undefined}
			closeButton={on('closable')}
			footer={
				on('footer') ? (
					<>
						<Button variant="ghost">Cancel</Button>
						<Button>Apply</Button>
					</>
				) : undefined
			}
			trigger={<Button variant="outline">Workspace settings</Button>}
		>
			<NameField {...{ props }} />
		</Dialog>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		description: { label: 'description', hint: 'one line under the title' },
		body: { label: 'body', hint: 'the sentence about what renaming touches' },
		footer: { label: 'footer', hint: 'the Cancel and Save pair, in the panel foot' },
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
			code: (props) => {
				const on = (key: string) => onOf({ props, key });

				return lines(
					`const [open, setOpen] = useState(false);`,
					'',
					`<Dialog`,
					`  open={open}`,
					`  onOpenChange={setOpen}`,
					`  title=${JSON.stringify(textOf({ props, own: 'Rename workspace' }))}`,
					on('description') && `  description="The new name shows everywhere, at once."`,
					on('footer') && `  footer={<>`,
					on('footer') && `    <Button variant="ghost">Cancel</Button>`,
					on('footer') && `    <Button>Save</Button>`,
					on('footer') && `  </>}`,
					!on('closable') && `  closeButton={false}`,
					`  trigger={<Button variant="outline">Rename workspace</Button>}`,
					`>`,
					`  <Input defaultValue="Lumo" aria-label="Name"${on('clearable') ? ' clearable' : ''} />`,
					on('body') &&
						`  <p className="text-xs">Renaming changes every link and invite that carries it.</p>`,
					`</Dialog>`,
				);
			},
			props: { description: true, body: true, footer: true, closable: true },
			render: ({ props }) => <Rename {...{ props }} />,
		},
		{
			title: 'Workspace settings',
			note: 'the same element for a longer form, opened from the toolbar',
			code: (props) => {
				const on = (key: string) => onOf({ props, key });

				return lines(
					`<Dialog`,
					`  title=${JSON.stringify(textOf({ props, own: 'Workspace settings' }))}`,
					on('description') && `  description="Name, region, and who may invite."`,
					on('footer') && `  footer={<>`,
					on('footer') && `    <Button variant="ghost">Cancel</Button>`,
					on('footer') && `    <Button>Apply</Button>`,
					on('footer') && `  </>}`,
					!on('closable') && `  closeButton={false}`,
					`  trigger={<Button variant="outline">Workspace settings</Button>}`,
					`>`,
					`  <Input defaultValue="Lumo" aria-label="Name"${on('clearable') ? ' clearable' : ''} />`,
					on('body') &&
						`  <p className="text-xs">Renaming changes every link and invite that carries it.</p>`,
					`</Dialog>`,
				);
			},
			props: { description: true, footer: true, closable: true, body: false },
			render: ({ props }) => <Settings {...{ props }} />,
		},
	],
	usage: (props) =>
		lines(
			`<Dialog`,
			`  title=${JSON.stringify(textOf({ props, own: 'Rename workspace' }))}`,
			onOf({ props, key: 'description' }) &&
				`  description="The new name shows everywhere, at once."`,
			`  trigger={<Button icon={<Pencil />}>Rename workspace</Button>}`,
			`>`,
			`  <Input defaultValue="Lumo" aria-label="Name"${onOf({ props, key: 'clearable' }) ? ' clearable' : ''} />`,
			`</Dialog>`,
		),
};

export default demo;
