import { Progress } from '@/components';

export const title = 'Indeterminate, in progress, and complete';
export const description =
	'Use an indeterminate bar when there is no measurable total. Otherwise, show the current progress or completion.';

export default function Example() {
	return (
		<div className="w-full max-w-sm space-y-5">
			<Progress value={null} label="Preparing files" />
			<Progress value={64} label="Uploading files" />
			<Progress value={100} label="Upload complete" />
		</div>
	);
}
