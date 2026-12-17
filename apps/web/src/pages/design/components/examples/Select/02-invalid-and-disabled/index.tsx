import { useState } from 'react';
import { Select } from '@/components';

export const title = 'Invalid and disabled';
export const description =
	'Use a non-searchable menu for a short list and clear the invalid state by choosing an option.';

export default function Example() {
	const [hasRegion, setHasRegion] = useState(false);
	const regions = [
		{ value: 'eu', label: 'Europe' },
		{ value: 'na', label: 'North America' },
		{ value: 'apac', label: 'Asia Pacific' },
	];

	return (
		<div className="flex w-full max-w-xl flex-wrap gap-4">
			<div className="min-w-0 flex-1 basis-44 space-y-2">
				<h3 className="text-sm font-medium">Backup region</h3>
				<Select
					ariaLabel="Backup region"
					options={regions}
					placeholder="Choose a region"
					searchable={false}
					invalid={!hasRegion}
					onChange={(value) => setHasRegion(value !== null)}
				/>
				{!hasRegion && <p className="text-sm text-destructive">Choose a backup region.</p>}
			</div>
			<div className="min-w-0 flex-1 basis-44 space-y-2">
				<h3 className="text-sm font-medium">Primary region</h3>
				<Select
					ariaLabel="Primary region"
					options={regions}
					defaultValue="eu"
					searchable={false}
					disabled
				/>
			</div>
		</div>
	);
}
