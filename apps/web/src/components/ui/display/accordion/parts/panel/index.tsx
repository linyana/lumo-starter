import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import type { ComponentProps, ReactNode } from 'react';
import { Transition } from '@/components/ui/display/transition';
import { clipFrame } from '@/lib/surface';
import { cn } from '@/lib/utils';

export type AccordionPanelProps = Omit<
	ComponentProps<typeof BaseAccordion.Panel>,
	'className' | 'children'
> & {
	className?: string;
	peek?: number;
	children?: ReactNode;
};

export function AccordionPanel({ className, peek = 0, children, ...props }: AccordionPanelProps) {
	return (
		<BaseAccordion.Panel
			keepMounted
			render={({ hidden: _hidden, ...panelProps }, state) => (
				<div
					{...panelProps}
					data-slot="accordion-panel"
					inert={!state.open}
					className={cn(clipFrame, className)}
				>
					<Transition height={state.open ? undefined : peek}>
						<div className="px-3 pb-2 text-sm text-muted-foreground">{children}</div>
					</Transition>
				</div>
			)}
			{...props}
		/>
	);
}
