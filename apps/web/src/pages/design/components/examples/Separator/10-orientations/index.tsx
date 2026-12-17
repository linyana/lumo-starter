import { Separator } from '@/components';

export const title = 'Dividers between sections and items';
export const description =
	'Use a horizontal divider between content blocks and a vertical one between related inline items.';

export default function Example() {
	return (
		<div className="w-full max-w-sm space-y-3 text-sm">
			<div>
				<p className="font-medium">Quarterly export</p>
				<p className="text-muted-foreground">Ready to download</p>
			</div>
			<Separator />
			<div className="flex items-center gap-3">
				<span>CSV</span>
				<Separator orientation="vertical" className="h-4" />
				<span>12,408 rows</span>
				<Separator orientation="vertical" className="h-4" />
				<span>1.4 MB</span>
			</div>
		</div>
	);
}
