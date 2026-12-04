import { ChevronRight } from 'lucide-react';
import type { ComponentProps } from 'react';
import { caret } from '@/lib/control';
import { cn } from '@/lib/utils';

export function AccordionIcon({ className, ...props }: ComponentProps<typeof ChevronRight>) {
	return (
		<ChevronRight
			data-slot="accordion-icon"
			aria-hidden="true"
			className={cn(
				caret,
				'text-muted-foreground transition-[color,transform] duration-(--duration-state)',
				'group-hover:text-foreground group-data-panel-open:text-foreground',
				className,
			)}
			{...props}
		/>
	);
}
