import { useState } from 'react';
import { Button, Card } from '@/components';

export const title = 'Hover and selection';
export const description =
	'Hover either card to see the border change. Select a delivery option to see the persistent selection ring.';

export default function Example() {
	const [selected, setSelected] = useState('daily');
	const schedules = [
		{ value: 'daily', title: 'Daily digest', description: 'One email every weekday.' },
		{ value: 'weekly', title: 'Weekly digest', description: 'One email every Monday.' },
	];

	return (
		<div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
			{schedules.map(({ value, title, description }) => (
				<Card
					key={value}
					title={title}
					description={description}
					hoverable
					selected={selected === value}
					footer={
						<Button
							variant="outline"
							aria-label={`Select ${title.toLowerCase()}`}
							aria-pressed={selected === value}
							onClick={() => setSelected(value)}
						>
							{selected === value ? 'Selected' : 'Select'}
						</Button>
					}
				/>
			))}
		</div>
	);
}
