import { useId, useState } from 'react';
import { Field, Input } from '@/components';

export const title = 'Integration settings';
export const description =
	'Compare a read-only ID, a disabled field, a loading field, and an address that needs correction.';

export default function Example() {
	const [invalid, setInvalid] = useState(true);
	const errorId = useId();

	return (
		<div className="grid w-full max-w-lg grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))] items-start gap-4">
			<Field label="Integration ID">
				<Input defaultValue="int_42bc" readOnly />
			</Field>
			<Field label="Organization (locked)">
				<Input defaultValue="North Studio" disabled />
			</Field>
			<Field label="Connection status">
				<Input defaultValue="Checking connection" loading readOnly />
			</Field>
			<Field label="Alert email">
				<Input
					type="email"
					defaultValue="ops@"
					invalid={invalid}
					aria-describedby={invalid ? errorId : undefined}
					onChange={(event) => setInvalid(!event.currentTarget.validity.valid)}
				/>
				{invalid && (
					<p id={errorId} className="text-sm text-muted-foreground">
						Include the domain after @.
					</p>
				)}
			</Field>
		</div>
	);
}
