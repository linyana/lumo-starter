import { Spinner } from '@/components';

export const title = 'Inline and delayed feedback';
export const description =
	'An inline spinner can share a visible label. When waiting takes longer, a caption can provide more context.';

export default function Example() {
	return (
		<div className="flex flex-wrap items-start justify-center gap-x-8 gap-y-4 text-sm">
			<div role="status" className="flex items-center gap-2">
				<Spinner size="1em" label={null} />
				Saving settings
			</div>
			<div className="min-h-14 text-center">
				<Spinner
					label="Generating the audit report"
					caption="Large workspaces take longer."
					captionDelay={800}
				/>
			</div>
		</div>
	);
}
