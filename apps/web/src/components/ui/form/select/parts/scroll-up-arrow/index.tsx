import { Select as BaseSelect } from '@base-ui/react/select';
import { ChevronUp } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import { scrollArrowClass } from './style';

export type SelectScrollUpArrowProps = ComponentProps<typeof BaseSelect.ScrollUpArrow>;

export function SelectScrollUpArrow({ className, ...props }: SelectScrollUpArrowProps) {
	return (
		<BaseSelect.ScrollUpArrow
			data-slot="select-scroll-up-arrow"
			className={cn(scrollArrowClass, className)}
			{...props}
		>
			<ChevronUp />
		</BaseSelect.ScrollUpArrow>
	);
}
