import { useState } from 'react';
import { Button, RollNumber } from '@/components';

export const title = 'Counting up and down';
export const description =
	'Each digit rolls on its own: a growing count lifts in from below, a shrinking one drops in from above.';

export default function Example() {
	const [granted, setGranted] = useState(3);
	const total = 12;

	return (
		<div className="flex flex-col items-start gap-3">
			<p className="text-sm">
				<RollNumber value={granted} /> of {total} granted
			</p>
			<div className="flex flex-wrap items-center gap-2">
				<Button
					variant="outline"
					size="sm"
					onClick={() => setGranted((value) => Math.max(0, value - 1))}
				>
					Revoke one
				</Button>
				<Button
					variant="outline"
					size="sm"
					onClick={() => setGranted((value) => Math.min(total, value + 1))}
				>
					Grant one
				</Button>
				<Button variant="outline" size="sm" onClick={() => setGranted(total)}>
					Grant all
				</Button>
			</div>
		</div>
	);
}
