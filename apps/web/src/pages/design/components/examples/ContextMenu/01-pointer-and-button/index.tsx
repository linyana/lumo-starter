import { Ellipsis, Pin } from 'lucide-react';
import { useRef, useState } from 'react';
import { Badge, Button, Card, ContextMenu } from '@/components';

export const title = 'One menu, two anchors';
export const description = 'Right-click the card to open at the pointer, or use its action button.';

export default function Example() {
	const trigger = useRef(null);
	const [source, setSource] = useState('');
	const [point, setPoint] = useState({ x: 0, y: 0 });
	const [pinned, setPinned] = useState(false);
	const anchor = source === 'pointer' ? point : source === 'button' ? trigger.current : null;

	return (
		<div
			className="w-full max-w-xs"
			onContextMenu={(event) => {
				event.preventDefault();
				if (event.clientX === 0 && event.clientY === 0) {
					setSource('button');
					return;
				}
				setPoint({ x: event.clientX, y: event.clientY });
				setSource('pointer');
			}}
		>
			<Card
				size="sm"
				title="Maintenance notes"
				description={pinned ? <Badge variant="soft">Pinned</Badge> : 'Shared document'}
				action={
					<Button
						ref={trigger}
						variant="ghost"
						size="icon-sm"
						icon={<Ellipsis />}
						aria-label="Maintenance notes actions"
						aria-haspopup="menu"
						aria-expanded={anchor !== null}
						onClick={() => setSource(source === 'button' ? '' : 'button')}
					/>
				}
			/>
			<ContextMenu
				anchor={anchor}
				onClose={() => setSource('')}
				items={[
					{
						label: pinned ? 'Unpin document' : 'Pin document',
						icon: <Pin />,
						onClick: () => setPinned(!pinned),
					},
					{ label: 'Move document', disabled: true },
				]}
			/>
		</div>
	);
}
