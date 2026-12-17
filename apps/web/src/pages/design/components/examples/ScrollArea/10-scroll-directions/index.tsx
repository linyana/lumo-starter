import { ScrollArea } from '@/components';

export const title = 'Vertical, horizontal, and two-axis scrolling';
export const description =
	'Scroll the activity list, the month strip, and the audit log to compare where each scrollbar appears.';

export default function Example() {
	const entries = Array.from({ length: 12 }, (_, index) => `Audit entry ${index + 1}`);
	const months = ['January', 'February', 'March', 'April', 'May', 'June'];

	return (
		<div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
			<div className="min-w-0">
				<p className="mb-2 text-xs font-medium">Activity</p>
				<ScrollArea height={112} className="rounded-lg border" classNames={{ content: 'p-2.5' }}>
					<ul className="space-y-2 text-sm">
						{entries.map((entry) => (
							<li key={entry}>{entry}</li>
						))}
					</ul>
				</ScrollArea>
			</div>
			<div className="min-w-0">
				<p className="mb-2 text-xs font-medium">Reporting months</p>
				<ScrollArea
					orientation="horizontal"
					className="rounded-lg border"
					classNames={{ content: 'p-2.5' }}
				>
					<ul className="flex w-max gap-2 text-sm">
						{months.map((month) => (
							<li key={month} className="rounded-md bg-muted px-3 py-2">
								{month}
							</li>
						))}
					</ul>
				</ScrollArea>
			</div>
			<div className="min-w-0 sm:col-span-2">
				<p className="mb-2 text-xs font-medium">Audit log</p>
				<ScrollArea
					orientation="both"
					height={112}
					className="rounded-lg border"
					classNames={{ content: 'p-2.5' }}
				>
					<ul className="w-max space-y-2 text-sm">
						{entries.map((entry) => (
							<li key={entry}>
								{entry} · Report was generated and delivered to all workspace owners.
							</li>
						))}
					</ul>
				</ScrollArea>
			</div>
		</div>
	);
}
