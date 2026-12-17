import { Button, useToast } from '@/components';

export const title = 'Notification tones';
export const description =
	'Trigger each notification to compare its icon and text. Trigger several to see how they stack.';

export default function Example() {
	const toast = useToast();
	const messages = [
		{ label: 'Plain', title: 'Preferences updated' },
		{ label: 'Success', title: 'Invitation sent', type: 'success' },
		{ label: 'Information', title: 'Report scheduled', type: 'info' },
		{ label: 'Warning', title: 'Storage almost full', type: 'warning' },
		{ label: 'Error', title: 'Export failed', type: 'error' },
		{ label: 'Loading', title: 'Generating report', type: 'loading' },
	];

	return (
		<div className="flex flex-wrap justify-center gap-2">
			{messages.map(({ label, title, type }) => (
				<Button
					key={label}
					variant="outline"
					onClick={() => toast.add({ title, type, timeout: 4500 })}
				>
					{label}
				</Button>
			))}
		</div>
	);
}
