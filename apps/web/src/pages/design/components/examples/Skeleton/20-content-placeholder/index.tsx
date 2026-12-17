import { useState } from 'react';
import { Avatar, Button, Card, Skeleton } from '@/components';

export const title = 'A placeholder that matches the content';
export const description =
	'Switch to the loaded view. The placeholder reserves the avatar and text spaces so the card does not jump.';

export default function Example() {
	const [loading, setLoading] = useState(true);

	return (
		<Card
			className="w-full max-w-sm"
			title="Report owner"
			footer={
				<Button variant="outline" onClick={() => setLoading(!loading)}>
					{loading ? 'Show loaded view' : 'Show placeholder'}
				</Button>
			}
		>
			<div aria-busy={loading} className="flex min-h-10 items-center gap-3">
				{loading ? (
					<div aria-hidden="true" className="flex items-center gap-3">
						<Skeleton className="size-8 rounded-full" />
						<div className="space-y-2">
							<Skeleton className="h-3.5 w-24" />
							<Skeleton className="h-3 w-32" />
						</div>
					</div>
				) : (
					<>
						<Avatar alt="Mori Chen" />
						<div>
							<p className="text-sm font-medium">Mori Chen</p>
							<p className="text-xs text-muted-foreground">Workspace owner</p>
						</div>
					</>
				)}
			</div>
		</Card>
	);
}
