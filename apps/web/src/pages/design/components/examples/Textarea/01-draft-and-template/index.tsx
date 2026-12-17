import { Field, Textarea } from '@/components';

export const title = 'Editable draft and read-only template';
export const description =
	'Edit or clear a draft while keeping the original template available to copy.';

export default function Example() {
	return (
		<div className="flex w-full max-w-xl flex-wrap gap-4">
			<Field label="Release note draft" className="min-w-0 flex-1 basis-44">
				<Textarea
					rows={3}
					defaultValue="Schedule reports from the Reports page."
					placeholder="Describe what changed"
					clearable
				/>
			</Field>
			<Field label="Release note template" className="min-w-0 flex-1 basis-44">
				<Textarea rows={3} defaultValue="Say what changed and where to find it." readOnly />
			</Field>
		</div>
	);
}
