import type { Demo, DemoProps } from '../../../registry';
import { dialogCode, NameDialog } from '../common';

const content = {
	label: 'Edit display name',
	description: 'Choose a name to show on your profile.',
	bodyNote: 'This does not change your sign-in details.',
	action: 'Save',
};

const Stage = ({ props }: { props: DemoProps }) => <NameDialog {...content} props={props} />;

const demo: Demo = {
	overview: 'compact',
	note: 'Change the options, then open the dialog to see what appears inside.',
	controls: {
		description: { label: 'description', hint: 'one line under the title' },
		body: { label: 'body', hint: 'an extra note below the name field' },
		footer: { label: 'footer', hint: 'the actions at the bottom of the panel' },
		closable: { label: 'closable', hint: 'the close button in the panel corner' },
		clearable: { label: 'clearable', hint: 'the name field offers a clear button' },
	},
	props: { description: true, body: true, footer: true, closable: true },
	text: { title: 'Title', placeholder: content.label },
	Stage,
	usage: (props) => dialogCode({ ...content, props }),
};

export default demo;
