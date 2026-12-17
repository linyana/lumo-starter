import { Badge, Button, Dialog } from '@/components';

export const title = 'Read-only details';
export const description =
	'Use a dialog with no footer when the user only needs to inspect a record.';

export default function Example() {
	return (
		<Dialog
			trigger={<Button variant="outline">View revision</Button>}
			title="Release notes, revision 4"
			description="The version currently visible to the workspace."
		>
			<dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-2 text-sm">
				<dt className="text-muted-foreground">Status</dt>
				<dd>
					<Badge variant="soft" color="success">
						Published
					</Badge>
				</dd>
				<dt className="text-muted-foreground">Editor</dt>
				<dd>Mina Park</dd>
				<dt className="text-muted-foreground">Changes</dt>
				<dd>Added the maintenance window.</dd>
			</dl>
		</Dialog>
	);
}
