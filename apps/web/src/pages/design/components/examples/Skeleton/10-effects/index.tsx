import { Skeleton } from '@/components';

export const title = 'Shimmer, pulse, and still placeholders';
export const description =
	'Compare the built-in effects on the same placeholder layout. Use the still option when animation would distract.';

export default function Example() {
	const effects = ['shimmer', 'pulse', 'none'] as const;

	return (
		<div className="grid w-full max-w-2xl gap-5 sm:grid-cols-3">
			{effects.map((effect) => (
				<div key={effect} className="min-w-0 space-y-2">
					<p className="text-xs font-medium text-muted-foreground capitalize">{effect}</p>
					<div aria-hidden="true" className="space-y-2">
						<Skeleton effect={effect} className="h-4 w-3/4" />
						<Skeleton effect={effect} className="h-3 w-full" />
						<Skeleton effect={effect} className="h-3 w-2/3" />
					</div>
				</div>
			))}
		</div>
	);
}
