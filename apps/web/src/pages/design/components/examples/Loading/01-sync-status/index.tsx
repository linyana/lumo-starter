import { Badge, ControlLoading } from '@/components';

export const title = 'Sync status';
export const description = 'Swap a status badge for a spinner without moving the rest of the row.';

export default function Example() {
	return (
		<div className="flex flex-wrap gap-4 text-sm">
			<div className="flex items-center gap-2">
				<span>Contacts</span>
				<ControlLoading className="w-auto">
					<Badge variant="secondary">Up to date</Badge>
				</ControlLoading>
			</div>
			<div className="flex items-center gap-2">
				<span>Orders</span>
				<ControlLoading loading className="w-auto">
					<Badge variant="secondary" aria-hidden>
						Up to date
					</Badge>
				</ControlLoading>
				<span role="status" className="sr-only">
					Checking order sync status
				</span>
			</div>
		</div>
	);
}
