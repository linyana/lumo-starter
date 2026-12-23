import { X } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { clearButton } from '@/lib/control';
import { cn } from '@/lib/utils';

export type ClearProps = Omit<ComponentProps<'button'>, 'type' | 'children'> & {
	label?: string;
	children?: ReactNode;
};

export function Clear({ className, label = 'Clear', children, ...props }: ClearProps) {
	return (
		<button type="button" aria-label={label} className={cn(clearButton, className)} {...props}>
			{children ?? <X />}
		</button>
	);
}
