import { FillIcon } from '@/components';

export const title = 'Filled feedback icons';
export const description =
	'Use filled marks for outcomes and pair them with text that explains what happened.';

export default function Example() {
	return (
		<ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
			<li className="flex items-center gap-2">
				<FillIcon name="circle-check" aria-hidden="true" className="size-5 text-success" />
				Backup complete
			</li>
			<li className="flex items-center gap-2">
				<FillIcon name="circle-exclamation" aria-hidden="true" className="size-5 text-warning" />
				Storage almost full
			</li>
			<li className="flex items-center gap-2">
				<FillIcon name="circle-x" aria-hidden="true" className="size-5 text-destructive" />
				Export failed
			</li>
		</ul>
	);
}
