import { tv } from 'tailwind-variants';
import { controlHeight, fieldPadding, shellEdge, shellFocus } from '@/lib/control';
import { cn } from '@/lib/utils';

export const inputVariants = tv({
	base: [
		'w-full min-w-0 text-foreground placeholder:text-muted-foreground',
		'transition-[color,background-color,border-color,box-shadow] duration-(--duration-state)',
		'disabled:cursor-not-allowed disabled:opacity-50',
		'data-disabled:cursor-not-allowed data-disabled:opacity-50',
		'data-loading:cursor-progress',
		'data-loading:disabled:opacity-100 data-loading:data-disabled:opacity-100',
		'file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground',
	],
	variants: {
		variant: {
			outline: cn(
				'rounded-md border border-input bg-background dark:border-border dark:bg-card',
				shellEdge,
			),
			filled: cn(
				'rounded-md border border-transparent bg-(--input-fill) focus-visible:bg-background',
				'hover:not-focus-visible:not-data-popup-open:not-data-pressed:not-disabled:not-data-disabled:bg-(--input-fill-hover)',
				'data-popup-open:bg-(--input-fill-hover)',
				shellFocus,
			),
			soft: cn('rounded-md border border-transparent bg-muted dark:bg-secondary', shellEdge),
			ghost: cn('rounded-md border border-transparent bg-transparent', shellFocus),
			underline: cn(
				'rounded-none border-x-0 border-t-0 border-b border-input bg-transparent dark:border-border',
				'[--shell-hover:var(--input-strong)]',
				'hover:not-focus-visible:not-data-popup-open:not-data-pressed:not-disabled:not-data-disabled:border-b-(--shell-hover)',
				'focus-visible:border-b-(--ring) focus-visible:outline-none',
				'data-popup-open:border-b-(--ring)',
				'data-pressed:border-b-(--ring)',
				'failed:border-b-destructive',
				'failed:focus-visible:border-b-destructive',
			),
		},
		size: {
			sm: `${controlHeight.sm} ${fieldPadding.sm}`,
			md: `${controlHeight.md} ${fieldPadding.md}`,
			lg: `${controlHeight.lg} ${fieldPadding.lg}`,
		},
	},
	defaultVariants: {
		variant: 'outline',
		size: 'md',
	},
});
