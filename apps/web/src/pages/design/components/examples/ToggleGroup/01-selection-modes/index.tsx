import { Bold, Italic, Underline } from 'lucide-react';
import { ToggleGroup } from '@/components';

export const title = 'Exclusive and multiple toggles';
export const description = 'Pick one alignment at a time or combine several text styles.';

export default function Example() {
	const alignments = [
		{ value: 'left', label: 'Left' },
		{ value: 'center', label: 'Center' },
		{ value: 'right', label: 'Right' },
	];
	const styles = [
		{ value: 'bold', 'aria-label': 'Bold', icon: <Bold /> },
		{ value: 'italic', 'aria-label': 'Italic', icon: <Italic /> },
		{ value: 'underline', 'aria-label': 'Underline', icon: <Underline />, disabled: true },
	];

	return (
		<div className="flex flex-wrap gap-6">
			<div className="space-y-2">
				<h3 className="text-sm font-medium">Alignment</h3>
				<ToggleGroup aria-label="Alignment" items={alignments} defaultValue={['left']} />
			</div>
			<div className="space-y-2">
				<h3 className="text-sm font-medium">Text styles</h3>
				<ToggleGroup
					aria-label="Text styles"
					items={styles}
					defaultValue={['bold']}
					variant="outline"
					multiple
				/>
			</div>
		</div>
	);
}
