import { ColorPicker } from '@/components';

export const title = 'Inline highlight editor';
export const description =
	'Keep the picker open for repeated edits and offer translucent highlight presets.';

export default function Example() {
	return (
		<ColorPicker
			label="Annotation highlight"
			defaultValue="#f5c45166"
			presets={['#f5c45166', '#64a79066', '#6a8ee566']}
			formats={['hex', 'rgb']}
			inline
			alpha
		/>
	);
}
