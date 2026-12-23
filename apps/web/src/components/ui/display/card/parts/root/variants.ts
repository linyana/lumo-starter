import { tv } from 'tailwind-variants';

export const cardVariants = tv({
	base: [
		'group/card flex flex-col',
		'rounded-xl border border-border bg-card text-card-foreground [--surface:var(--card)]',
		'transition-[border-color,background-color,box-shadow] duration-(--duration-state)',
	],
	variants: {
		size: {
			sm: 'gap-4 py-4',
			md: 'gap-6 py-6',
		},
		hoverable: {
			true: 'hover:border-foreground/15',
		},
		/** A ring rather than a border: the card already spends its border on the theme edge. */
		selected: {
			true: 'bg-row-selected ring-2 ring-primary/40',
			false: '',
		},
	},
	defaultVariants: {
		size: 'md',
		hoverable: false,
		selected: false,
	},
});
