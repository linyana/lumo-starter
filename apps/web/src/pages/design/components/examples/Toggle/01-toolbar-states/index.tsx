import { Pin } from 'lucide-react';
import { Toggle } from '@/components';

export const title = 'Toolbar toggle states';
export const description =
	'Compare ghost and outline toggles, including an icon-only action, a disabled action, and a loading action.';

export default function Example() {
	return (
		<div className="flex flex-wrap items-center gap-2">
			<Toggle size="icon" aria-label="Pin toolbar">
				<Pin />
			</Toggle>
			<Toggle variant="outline" defaultPressed>
				Snap to grid
			</Toggle>
			<Toggle variant="outline" disabled>
				Show guides
			</Toggle>
			<Toggle variant="outline" loading>
				Lock guides
			</Toggle>
		</div>
	);
}
