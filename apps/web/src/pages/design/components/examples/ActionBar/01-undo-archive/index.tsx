import { Archive, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { ActionBar, Button } from '@/components';

export const title = 'Undo an archive';
export const description = 'Show a compact bar after an action and let users reverse it in place.';

export default function Example() {
	const [archived, setArchived] = useState(false);
	const [visible, setVisible] = useState(false);

	return (
		<>
			<Button
				variant="outline"
				icon={<Archive />}
				onClick={() => {
					setArchived(!archived);
					setVisible(!archived);
				}}
			>
				{archived ? 'Restore draft' : 'Archive draft'}
			</Button>
			<ActionBar visible={visible} compact>
				<p role="status" className="text-sm">
					Draft archived
				</p>
				<Button
					size="sm"
					variant="outline"
					icon={<Undo2 />}
					onClick={() => {
						setArchived(false);
						setVisible(false);
					}}
				>
					Undo
				</Button>
				<Button size="sm" variant="ghost" onClick={() => setVisible(false)}>
					Dismiss
				</Button>
			</ActionBar>
		</>
	);
}
