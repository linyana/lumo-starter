import { useState } from 'react';
import { Button, Steps } from '@/components';

export const title = 'Numbered progress';
export const description = 'Step forward and back to see completed, current, and upcoming steps.';

export default function Example() {
	const [current, setCurrent] = useState(1);
	const items = [{ title: 'Draft' }, { title: 'Review' }, { title: 'Publish' }];

	return (
		<div className="grid w-full max-w-lg gap-4">
			<Steps items={items} current={current} />
			<div className="flex flex-wrap gap-2">
				<Button
					variant="outline"
					size="sm"
					disabled={current === 0}
					onClick={() => setCurrent(current - 1)}
				>
					Previous
				</Button>
				<Button
					size="sm"
					disabled={current === items.length - 1}
					onClick={() => setCurrent(current + 1)}
				>
					Next
				</Button>
			</div>
		</div>
	);
}
