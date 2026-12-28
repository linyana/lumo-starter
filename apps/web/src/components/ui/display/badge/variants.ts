import { tv } from 'tailwind-variants';
import { colorVars, emphasis, iconSlot } from '@/lib/control';

export const badgeVariants = tv({
	base: ['inline-flex shrink-0 items-center align-middle whitespace-nowrap', iconSlot],
	variants: {
		variant: {
			solid: emphasis.solid,
			soft: emphasis.soft,
			outline: emphasis.outline,
			ghost: emphasis.ghost,
			link: emphasis.link,
		},
		color: colorVars,
		size: {
			md: 'gap-1 rounded-md px-1.5 py-0.5 text-xs leading-4 font-medium',
			sm: 'gap-1.5 rounded-md px-2 py-0.5 text-[11px] leading-4 font-normal',
		},
		mono: {
			true: 'font-mono tabular-nums',
			false: '',
		},
	},
	defaultVariants: {
		variant: 'solid',
		color: 'primary',
		size: 'md',
		mono: false,
	},
});
