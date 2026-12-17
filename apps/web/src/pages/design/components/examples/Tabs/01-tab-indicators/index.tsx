import { Tabs } from '@/components';

export const title = 'Tab indicator variants';
export const description =
	'Compare rounded, pill, square, and point indicators with the same pair of tabs.';

export default function Example() {
	const items = [
		{ value: 'summary', label: 'Summary', content: 'See the latest project updates.' },
		{ value: 'activity', label: 'Activity', content: 'Review recent changes.' },
	];

	return (
		<div className="flex w-full max-w-md flex-wrap gap-x-8 gap-y-6">
			<div className="flex-1 basis-36 space-y-2">
				<h3 className="text-sm font-medium">Rounded</h3>
				<Tabs items={items} ariaLabel="Rounded tabs" variant="rounded" />
			</div>
			<div className="flex-1 basis-36 space-y-2">
				<h3 className="text-sm font-medium">Pill</h3>
				<Tabs items={items} ariaLabel="Pill tabs" variant="pill" />
			</div>
			<div className="flex-1 basis-36 space-y-2">
				<h3 className="text-sm font-medium">Square</h3>
				<Tabs items={items} ariaLabel="Square tabs" variant="square" />
			</div>
			<div className="flex-1 basis-36 space-y-2">
				<h3 className="text-sm font-medium">Point</h3>
				<Tabs items={items} ariaLabel="Point tabs" variant="point" />
			</div>
		</div>
	);
}
