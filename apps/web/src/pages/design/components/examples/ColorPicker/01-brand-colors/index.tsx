import { ColorPicker } from '@/components';

export const title = 'Brand colors';
export const description =
	'Offer brand swatches for the workspace accent and show the inherited logo color without allowing edits.';

export default function Example() {
	return (
		<div className="flex flex-wrap gap-4">
			<div className="grid justify-items-start gap-2">
				<p className="text-sm">Workspace accent</p>
				<ColorPicker
					label="Workspace accent"
					defaultValue="#176b63"
					presets={['#23395b', '#176b63', '#945b26']}
				/>
			</div>
			<div className="grid justify-items-start gap-2">
				<p className="text-sm">Inherited logo color</p>
				<ColorPicker label="Inherited logo color" defaultValue="#23395b" disabled />
			</div>
		</div>
	);
}
