import { Checkbox } from '@/components';

export const title = 'Export options';
export const description =
	'Keep unavailable and loading options visible beside the choices people can change.';

export default function Example() {
	return (
		<div className="grid w-full max-w-md grid-cols-2 gap-3">
			<Checkbox label="Include column headers" defaultValue />
			<Checkbox label="Include archived rows" />
			<Checkbox label="Include private notes (restricted)" disabled />
			<Checkbox label="Checking attachment access" loading />
		</div>
	);
}
