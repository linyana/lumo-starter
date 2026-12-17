import { Select } from '@/components';

export const title = 'Single and multiple selection';
export const description =
	'Search for one primary language or add several translation languages as removable tags.';

export default function Example() {
	const languages = [
		{ value: 'en', label: 'English' },
		{ value: 'de', label: 'German' },
		{ value: 'ja', label: 'Japanese' },
		{ value: 'pt', label: 'Portuguese' },
		{ value: 'es', label: 'Spanish', disabled: true },
	];

	return (
		<div className="flex w-full max-w-xl flex-wrap gap-4">
			<div className="min-w-0 flex-1 basis-44 space-y-2">
				<h3 className="text-sm font-medium">Primary language</h3>
				<Select
					ariaLabel="Primary language"
					options={languages}
					placeholder="Find a language"
					defaultValue="en"
					clearable
				/>
			</div>
			<div className="min-w-0 flex-1 basis-44 space-y-2">
				<h3 className="text-sm font-medium">Translation languages</h3>
				<Select
					ariaLabel="Translation languages"
					options={languages}
					placeholder="Add a language"
					defaultValue={['de', 'ja']}
					multiple
					clearable
				/>
			</div>
		</div>
	);
}
