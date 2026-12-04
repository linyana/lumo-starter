import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type AccordionItemProps = Omit<ComponentProps<typeof BaseAccordion.Item>, 'className'> & {
	className?: string;
};

export function AccordionItem({ className, ...props }: AccordionItemProps) {
	return (
		<BaseAccordion.Item
			data-slot="accordion-item"
			className={cn(
				'relative min-w-0',
				'[&:not(:last-child)]:after:absolute [&:not(:last-child)]:after:inset-x-0',
				'[&:not(:last-child)]:after:-bottom-px [&:not(:last-child)]:after:h-px',
				'[&:not(:last-child)]:after:pointer-events-none [&:not(:last-child)]:after:bg-border',
				'[&:not(:last-child)]:after:transition-opacity [&:not(:last-child)]:after:duration-(--duration-state)',
				'[&:has([data-slot=accordion-trigger]:hover)]:after:opacity-0',
				'[&:has(+*_[data-slot=accordion-trigger]:hover)]:after:opacity-0',
				className,
			)}
			{...props}
		/>
	);
}
