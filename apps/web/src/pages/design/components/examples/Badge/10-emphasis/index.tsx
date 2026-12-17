import { Badge } from '@/components';

export const title = 'Badge emphasis';
export const description =
	'Compare the fill and border treatments while the status stays the same. Secondary uses a neutral fill.';

export default function Example() {
	const variants = ['solid', 'soft', 'outline', 'ghost', 'link', 'secondary'] as const;

	return (
		<ul className="flex flex-wrap items-start gap-x-6 gap-y-4">
			{variants.map((variant) => (
				<li key={variant} className="flex flex-col items-start gap-2">
					<Badge variant={variant}>Published</Badge>
					<span className="text-xs text-muted-foreground">{variant}</span>
				</li>
			))}
		</ul>
	);
}
