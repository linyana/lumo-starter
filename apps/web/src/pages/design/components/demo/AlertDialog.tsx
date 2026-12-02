import { Button } from '@/components';
import { AlertDialog } from '@/components/ui/overlay/alert-dialog';
import type { Demo, DemoProps } from '../registry';
import { lines, offOf, onOf } from './util';

// The real alert dialog: the page's button opens it, the confirm runs the action, and a pending
// request keeps both buttons from being pressed twice.
const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => props[key] === true && !offOf(props).includes(key);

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
			'<AlertDialog',
			'  title="Delete this workspace?"',
			'  description="Every member loses access at once, and nothing can be recovered afterwards."',
			'  confirmLabel="Delete"',
			destructive && '  destructive',
			pending && '  pending',
			`  trigger={<Button variant="outline"${destructive ? ' color="destructive"' : ''}>Delete</Button>}`,
			'  onConfirm={remove}',
			'>',
			body && '  <p className="font-mono text-xs">lumo-dev</p>',
			'</AlertDialog>',
		);
	},
};

export default demo;
