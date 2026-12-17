import { Collapsible } from '@/components';

export const title = 'Collapsed, open, and disabled';
export const description =
	'Compare the caret and panel in each state. The first two triggers can be toggled; the last is unavailable.';

export default function Example() {
	return (
		<div className="w-full max-w-sm divide-y divide-border-soft">
			<Collapsible title="Advanced filters">
				<p className="px-3 pb-3 text-sm">Narrow results by owner and date.</p>
			</Collapsible>
			<Collapsible title="Delivery window" defaultOpen>
				<p className="px-3 pb-3 text-sm">Reports are sent at 09:00 UTC.</p>
			</Collapsible>
			<Collapsible title="Admin settings (owners only)" disabled>
				<p className="px-3 pb-3 text-sm">Set the workspace retention policy.</p>
			</Collapsible>
		</div>
	);
}
