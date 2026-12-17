import { useId, useState } from 'react';
import { Field, Textarea } from '@/components';

export const title = 'Invalid and disabled';
export const description =
	'Explain how to correct an invalid note and contrast it with a field that is unavailable.';

export default function Example() {
	const [note, setNote] = useState('');
	const errorId = useId();
	const missing = note.trim() === '';

	return (
		<div className="flex w-full max-w-xl flex-wrap gap-4">
			<Field label="Reason for the change" className="min-w-0 flex-1 basis-44">
				<Textarea
					rows={3}
					value={note}
					onChange={(event) => setNote(event.target.value)}
					aria-invalid={missing || undefined}
					aria-describedby={missing ? errorId : undefined}
				/>
				{missing && (
					<p id={errorId} className="text-sm text-destructive">
						Enter a reason for the change.
					</p>
				)}
			</Field>
			<Field label="Reviewer notes" className="min-w-0 flex-1 basis-44" disabled>
				<Textarea rows={3} placeholder="Available after review" disabled />
			</Field>
		</div>
	);
}
