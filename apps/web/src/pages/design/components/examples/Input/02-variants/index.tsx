import { Field, Input, type InputVariant } from '@/components';

export const title = 'Variants';
export const description =
	'Five field appearances share one size scale, focus treatment, and invalid styling.';

const VARIANTS: readonly { variant: InputVariant; label: string; hint: string }[] = [
	{ variant: 'outline', label: 'Outline', hint: 'The default framed field.' },
	{ variant: 'filled', label: 'Filled', hint: 'A tinted field with no border.' },
	{ variant: 'soft', label: 'Soft', hint: 'A muted fill that grows an edge on hover.' },
	{ variant: 'ghost', label: 'Ghost', hint: 'No frame; only the focus ring marks it.' },
	{ variant: 'underline', label: 'Underline', hint: 'A single bottom rule, flush with the text.' },
];

export default function Example() {
	return (
		<div className="grid w-full max-w-lg grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] items-start gap-4">
			{VARIANTS.map(({ variant, label, hint }) => (
				<Field key={variant} label={label} description={hint}>
					<Input variant={variant} placeholder="name@company.com" />
				</Field>
			))}
		</div>
	);
}
