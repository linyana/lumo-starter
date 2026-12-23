import { tv } from 'tailwind-variants';
import { scrollArea } from '@/lib/surface';
import { cn } from '@/lib/utils';

export const layoutVariants = tv({
	slots: {
		root: 'layout-shell flex h-svh w-full overflow-hidden bg-layout-background',
		main: 'flex min-h-0 min-w-0 flex-1 flex-col',
		frame: 'flex min-h-0 min-w-0 flex-1 flex-col',
		surface: cn('relative flex min-w-0 flex-1 flex-col', scrollArea),
	},
	variants: {
		variant: {
			default: {
				frame: 'md:p-2 md:ps-0',
				surface:
					'bg-layout-content text-card-foreground [--surface:var(--layout-content)] md:rounded-xl',
			},
			plain: {
				surface: 'bg-layout-content [--surface:var(--layout-content)]',
			},
		},
	},
	defaultVariants: {
		variant: 'default',
	},
});
