import { Settings2 } from 'lucide-react';
import { useState } from 'react';
import { Button, Popover, Switch } from '@/components';

export const title = 'Inline view options';
export const description = 'Let users change what is visible without leaving the current view.';

export default function Example() {
	const [showCompleted, setShowCompleted] = useState(true);

	return (
		<div className="grid justify-items-start gap-3">
			<Popover
				align="end"
				arrow={false}
				trigger={
					<Button variant="outline" icon={<Settings2 />}>
						View options
					</Button>
				}
			>
				<Switch label="Show completed tasks" value={showCompleted} onChange={setShowCompleted} />
			</Popover>
			<ul className="space-y-1 text-sm">
				<li>Review release notes</li>
				{showCompleted && <li className="text-muted-foreground">Schedule maintenance (done)</li>}
			</ul>
		</div>
	);
}
