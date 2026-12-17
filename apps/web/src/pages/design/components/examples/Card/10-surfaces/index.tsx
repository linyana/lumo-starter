import { Card } from '@/components';

export const title = 'Cards on gray and white surfaces';
export const description =
	'The gray surface uses a softer border because the surrounding page already contrasts with the card. The white surface uses a clearer border inside a panel.';

export default function Example() {
	return (
		<div className="grid w-full max-w-2xl gap-3 sm:grid-cols-2">
			<div className="rounded-lg bg-layout-content p-3">
				<Card title="Activity" description="On a gray page" surface="gray">
					<p className="text-sm">The last export was completed today.</p>
				</Card>
			</div>
			<div className="rounded-lg bg-card p-3">
				<Card title="Activity" description="Inside a white panel" surface="white">
					<p className="text-sm">The last export was completed today.</p>
				</Card>
			</div>
		</div>
	);
}
