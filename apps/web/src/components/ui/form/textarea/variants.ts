import { tv } from 'tailwind-variants';
import { fieldShell } from '@/lib/control';

export const textareaVariants = tv({
	base: [fieldShell, 'read-only:bg-muted', 'resize-y'],
	variants: {
		size: {
			sm: 'min-h-16 px-2.5 py-1.5',
			md: 'min-h-20 px-3 py-2',
			lg: 'min-h-24 px-3.5 py-2.5',
		},
	},
	defaultVariants: {
		size: 'md',
	},
});
