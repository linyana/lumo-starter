import { tv } from 'tailwind-variants';
import { controlHeight, fieldText, iconSlot, pressable, stateLayer } from '@/lib/control';

export const toggleVariants = tv({
	base: [
		'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap',
		'relative rounded-md font-medium select-none',
		'transition-[color,background-color,border-color,translate,scale]',
		'ease-(--ease-spring) duration-(--duration-state)',
		pressable,
		stateLayer,
		'data-pressed:after:opacity-(--state-layer-hover-opacity)',
		'data-pressed:hover:after:opacity-(--state-layer-selected-hover-opacity)',
		'data-pressed:active:after:opacity-(--state-layer-pressed-opacity)',
		'data-disabled:pointer-events-none data-disabled:opacity-50',
		'data-loading:cursor-progress',
		'data-loading:disabled:opacity-100 data-loading:data-disabled:opacity-100',
		iconSlot,
	],
	variants: {
		variant: {
			ghost: 'bg-transparent',
			outline: 'border bg-background',
		},
		size: {
			sm: `${controlHeight.sm} gap-1.5 px-3 ${fieldText.sm}`,
			md: `${controlHeight.md} px-4 ${fieldText.md}`,
			lg: `${controlHeight.lg} px-6 ${fieldText.lg}`,
			icon: 'size-8 text-sm',
		},
	},
	defaultVariants: {
		variant: 'ghost',
		size: 'md',
	},
});
