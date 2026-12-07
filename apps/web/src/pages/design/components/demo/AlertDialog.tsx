import { AlertDialog, Button } from '@/components';
import type { Demo, DemoProps } from '../registry';
import { lines, onOf } from './util';

const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => onOf({ props, key });

	return (
		<AlertDialog
			title="Delete this workspace?"
			description="Every member loses access at once, and nothing can be recovered afterwards."
			confirmLabel="Delete"
			destructive={on('destructive')}
			pending={on('pending')}
			trigger={
				<Button variant="outline" color={on('destructive') ? 'destructive' : undefined}>
					Delete
				</Button>
			}
		>
			{on('body') && (
				<p className="rounded-md border border-border-soft bg-muted/50 px-3 py-2 font-mono text-xs">
					lumo-dev
				</p>
			)}
		</AlertDialog>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		destructive: { hint: 'the confirm takes the destructive fill' },
		body: { hint: 'what exactly is about to go, named in mono' },
		pending: { hint: 'the confirm holds a spinner while the request runs' },
	},
	hidden: [],
	props: { destructive: true, body: true },
	Stage,
	usage: (props) => {
		const destructive = onOf({ props, key: 'destructive' });
		const pending = onOf({ props, key: 'pending' });
		const body = onOf({ props, key: 'body' });

		return lines(
			'return (',
			'  <AlertDialog',
			'    title="Delete this workspace?"',
			'    description="Every member loses access at once, and nothing can be recovered afterwards."',
			'    confirmLabel="Delete"',
			destructive && '    destructive',
			pending && '    pending',
			`    trigger={<Button variant="outline"${destructive ? ' color="destructive"' : ''}>Delete</Button>}`,
			"    onConfirm={() => console.info('Simulated deletion of lumo-dev')}",
			body ? '  >' : '  />',
			body &&
				'    <p className="rounded-md border border-border-soft bg-muted/50 px-3 py-2 font-mono text-xs">lumo-dev</p>',
			body && '  </AlertDialog>',
			');',
		);
	},
};

export default demo;
