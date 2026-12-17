import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button, Tooltip } from '@/components';

export const title = 'Icon-only zoom controls';
export const description =
	'Label compact actions with tooltips and keep the controls usable by keyboard.';

export default function Example() {
	const [zoom, setZoom] = useState(100);

	return (
		<div className="flex items-center gap-2">
			<Tooltip content="Zoom out">
				<Button
					variant="outline"
					size="icon-sm"
					aria-label="Zoom out"
					icon={<Minus />}
					disabled={zoom === 50}
					onClick={() => setZoom(zoom - 25)}
				/>
			</Tooltip>
			<output aria-label="Zoom level" className="w-12 text-center text-sm tabular-nums">
				{zoom}%
			</output>
			<Tooltip content="Zoom in">
				<Button
					variant="outline"
					size="icon-sm"
					aria-label="Zoom in"
					icon={<Plus />}
					disabled={zoom === 200}
					onClick={() => setZoom(zoom + 25)}
				/>
			</Tooltip>
		</div>
	);
}
