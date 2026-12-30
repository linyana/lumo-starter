import { tv } from 'tailwind-variants';
import {
	controlBox,
	controlMinHeight,
	fieldText,
	iconSlot,
	pressable as pressStyles,
	stateLayer,
} from '@/lib/control';

export const buttonVariants = tv({
	base: [
		'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap',
		'relative rounded-md font-medium select-none',
		'transition-[color,background-color,border-color,translate,scale]',
		'ease-(--ease-spring) duration-(--duration-state)',
		stateLayer,
		'data-pressed:after:opacity-(--state-layer-hover-opacity)',
		'data-popup-open:after:opacity-(--state-layer-hover-opacity)',
		'disabled:pointer-events-none',
		'data-disabled:not-data-loading:opacity-50',
		'data-disabled:not-data-loading:cursor-not-allowed',
		'data-loading:cursor-progress',
		iconSlot,
		"[&_svg:not([class*='stroke-'])]:stroke-[1.85]",
		'cursor-pointer',
	],
	variants: {
		// Kept apart from `variant` because a row or an input-shaped trigger must not shrink on press.
		pressable: {
			true: pressStyles,
			false: '',
		},
		variant: {
			default: 'bg-primary text-primary-foreground',
			secondary: 'bg-secondary text-secondary-foreground',
			outline: 'border bg-background',
			ghost: 'bg-transparent',
			link: 'text-primary underline-offset-4 hover:underline after:hidden',
		},
		size: {
			'2xs': 'gap-1 text-xs',
			xs: `gap-1 ${fieldText.xs}`,
			sm: `gap-1.5 ${fieldText.sm}`,
			md: fieldText.md,
			lg: fieldText.lg,
		},
		iconOnly: {
			true: '',
			false: '',
		},
		color: {
			destructive: '',
			muted: 'text-muted-foreground active:text-foreground',
		},
	},
	compoundVariants: [
		{
			iconOnly: false,
			size: '2xs',
			class: 'h-5 px-1.5 has-data-[icon=start]:ps-1 has-data-[icon=end]:pe-1',
		},
		{
			iconOnly: false,
			size: 'xs',
			class: `${controlMinHeight.xs} px-2 has-data-[icon=start]:ps-1.5 has-data-[icon=end]:pe-1.5`,
		},
		{
			iconOnly: false,
			size: 'sm',
			class: `${controlMinHeight.sm} px-3 has-data-[icon=start]:ps-2 has-data-[icon=end]:pe-2`,
		},
		{
			iconOnly: false,
			size: 'md',
			class: `${controlMinHeight.md} px-4 has-data-[icon=start]:ps-3 has-data-[icon=end]:pe-3`,
		},
		{
			iconOnly: false,
			size: 'lg',
			class: `${controlMinHeight.lg} px-6 has-data-[icon=start]:ps-5 has-data-[icon=end]:pe-5`,
		},
		{
			iconOnly: true,
			size: '2xs',
			class:
				"size-5 rounded-full p-0 text-sm before:absolute before:-inset-1.5 before:content-['']",
		},
		{ iconOnly: true, size: 'xs', class: `${controlBox.xs} p-0` },
		{ iconOnly: true, size: 'sm', class: `${controlBox.sm} p-0` },
		{ iconOnly: true, size: 'md', class: `${controlBox.md} p-0` },
		{ iconOnly: true, size: 'lg', class: `${controlBox.lg} p-0` },
		{
			variant: 'default',
			class: [
				'[--state-layer-hover-opacity:var(--state-layer-fill-hover-opacity)]',
				'[--state-layer-pressed-opacity:var(--state-layer-fill-pressed-opacity)]',
			],
		},
		{
			color: 'destructive',
			variant: 'default',
			class: 'bg-destructive text-destructive-foreground',
		},
		{ color: 'destructive', variant: 'secondary', class: 'bg-destructive/10 text-destructive' },
		{ color: 'destructive', variant: 'outline', class: 'border-destructive text-destructive' },
		{ color: 'destructive', variant: 'ghost', class: 'text-destructive' },
		{ color: 'destructive', variant: 'link', class: 'text-destructive' },
	],
	defaultVariants: {
		variant: 'default',
		size: 'md',
		iconOnly: false,
		pressable: true,
	},
});
