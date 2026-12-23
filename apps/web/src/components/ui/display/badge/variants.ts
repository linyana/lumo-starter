import { tv } from 'tailwind-variants';
import { colorVars, emphasis, iconSlot } from '@/lib/control';

export const badgeVariants = tv({
	base: [
		'inline-flex shrink-0 items-center gap-1 align-middle whitespace-nowrap',
		'rounded-md px-1.5 py-0.5',
		'text-xs leading-4 font-medium',
		iconSlot,
	],
	variants: {
		variant: {
			solid: emphasis.solid,
			soft: emphasis.soft,
			outline: emphasis.outline,
			ghost: emphasis.ghost,
			link: emphasis.link,
		},
		color: colorVars,
	},
	defaultVariants: {
		variant: 'solid',
		color: 'primary',
	},
});
