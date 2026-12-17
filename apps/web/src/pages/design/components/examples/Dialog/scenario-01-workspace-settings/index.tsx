import type { DemoProps, DemoScenario } from '../../../registry';
import { dialogCode, NameDialog } from '../common';

const content = {
	label: 'Workspace settings',
	description: 'Change how this workspace appears.',
	action: 'Apply',
};

const Settings = ({ props }: { props: DemoProps }) => <NameDialog {...content} props={props} />;

const scenario: DemoScenario = {
	title: 'Workspace settings',
	note: 'Open a dialog from a toolbar action and apply a change using the footer.',
	code: (props) => dialogCode({ ...content, props }),
	props: { description: true, footer: true, closable: true, body: false },
	Preview: Settings,
};

export default scenario;
