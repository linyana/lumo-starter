import { X } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/form/button';
import { cn } from '@/lib/utils';

export type SelectClearProps = Omit<
	ButtonProps,
	'variant' | 'size' | 'color' | 'icon' | 'pressable' | 'data-slot'
> & {
	className?: string;
};

export function SelectClear({ className, ...props }: SelectClearProps) {
	return (
		<Button
			data-slot="select-clear"
			variant="ghost"
			color="muted"
			size="2xs"
			pressable={false}
			icon={<X />}
			className={cn('absolute inset-y-0 end-8 my-auto', className)}
			{...props}
		/>
	);
}
