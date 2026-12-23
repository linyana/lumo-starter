import { tv } from 'tailwind-variants';

export const pageVariants = tv({
	slots: {
		root: 'flex w-full flex-col gap-3',
		header: 'flex flex-wrap items-start gap-x-4 gap-y-2',
		heading: 'flex min-w-0 flex-col gap-1',
		breadcrumb: 'text-xs text-muted-foreground',
		title: 'truncate text-2xl font-semibold',
		description: 'text-sm text-muted-foreground',
		actions: 'ms-auto flex shrink-0 items-center gap-2',
	},
	variants: {
		width: {
			full: {},
			narrow: {
				root: 'mx-auto max-w-[800px]',
				breadcrumb: 'px-4',
				title: 'px-4',
				description: 'px-4',
			},
		},
	},
	defaultVariants: {
		width: 'full',
	},
});
