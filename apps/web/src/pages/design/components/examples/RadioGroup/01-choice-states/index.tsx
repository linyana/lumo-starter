import { RadioGroup } from '@/components';

export const title = 'Choice states';
export const description =
	'Compare an editable group with a locked choice and a choice being saved.';

export default function Example() {
	const options = [
		{ value: 'private', label: 'Only me' },
		{ value: 'team', label: 'My team' },
		{ value: 'public', label: 'Anyone with the link', disabled: true },
	];

	return (
		<div className="flex w-full flex-wrap gap-6">
			<div className="space-y-2">
				<h3 className="text-sm font-medium">Report access</h3>
				<RadioGroup aria-label="Report access" options={options} defaultValue="private" />
			</div>
			<div className="space-y-2">
				<h3 className="text-sm font-medium">Locked by policy</h3>
				<RadioGroup aria-label="Locked by policy" options={options} value="team" disabled />
			</div>
			<div className="space-y-2">
				<h3 className="text-sm font-medium">Saving access</h3>
				<RadioGroup aria-label="Saving access" options={options} value="team" loading />
			</div>
		</div>
	);
}
