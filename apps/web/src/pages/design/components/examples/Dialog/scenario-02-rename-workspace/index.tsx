import type { DemoProps, DemoScenario } from '../../../registry';
import { dialogCode, NameDialog } from '../common';

const content = {
	label: 'Rename workspace',
	description: 'The new name shows everywhere, at once.',
	bodyNote: 'Renaming changes every link and invite that carries it.',
	action: 'Save',
};

const Rename = ({ props }: { props: DemoProps }) => <NameDialog {...content} props={props} />;

const scenario: DemoScenario = {
	title: 'Renaming a workspace',
	note: 'Open the form and save a new name or cancel without changing it.',
	code: (props) => dialogCode({ ...content, props }),
	props: { description: true, body: true, footer: true, closable: true },
	Preview: Rename,
};

export default scenario;
