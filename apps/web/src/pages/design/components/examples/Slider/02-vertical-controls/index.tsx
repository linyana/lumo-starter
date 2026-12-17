import { Slider } from '@/components';

export const title = 'Vertical controls';
export const description =
	'Stack the slider tracks vertically and compare a draggable thumb with a loading thumb.';

export default function Example() {
	const track = { control: 'h-28' };

	return (
		<div className="flex gap-8">
			<Slider
				label="Bass"
				orientation="vertical"
				defaultValue={70}
				className="w-24"
				classNames={track}
			/>
			<Slider
				label="Treble"
				orientation="vertical"
				value={40}
				className="w-24"
				classNames={track}
				loading
			/>
		</div>
	);
}
