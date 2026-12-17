import { Field, Input } from '@/components';

export const title = 'Workspace details';
export const description =
	'Explain the handle format, validate when focus leaves the field, and keep the workspace ID locked.';

export default function Example() {
	return (
		<div className="flex w-full max-w-md flex-wrap items-start gap-4">
			<Field
				label="Workspace handle"
				required
				description="Use lowercase letters, numbers, and hyphens."
				error="Enter a handle like north-studio."
				validationMode="onBlur"
				className="min-w-40 flex-1"
			>
				<Input defaultValue="North Studio" pattern="[a-z0-9]+(-[a-z0-9]+)*" required />
			</Field>
			<Field label="Workspace ID" disabled className="min-w-40 flex-1">
				<Input defaultValue="ws_42bc" />
			</Field>
		</div>
	);
}
