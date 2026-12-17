import { Button } from '@/components';

export const title = 'Publishing actions';
export const description =
	'Use one primary action and keep drafting and previewing visually quieter.';

export default function Example() {
	return (
		<div className="flex flex-wrap items-center gap-2">
			<Button variant="link">Publishing guide</Button>
			<Button variant="ghost">Cancel</Button>
			<Button variant="outline">Preview</Button>
			<Button variant="secondary">Save draft</Button>
			<Button>Publish update</Button>
		</div>
	);
}
