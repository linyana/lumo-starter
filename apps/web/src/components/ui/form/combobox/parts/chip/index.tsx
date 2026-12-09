import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import { X } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { Badge } from '@/components/ui/display/badge';
import { iconSlot } from '@/lib/control';
import { cn } from '@/lib/utils';

export type ComboboxChipProps = Omit<ComponentProps<typeof BaseCombobox.Chip>, 'className'> & {
	size?: 'sm' | 'md' | 'lg';
	className?: string;
	children?: ReactNode;
};

const chipSize = {
	sm: 'h-5',
	md: 'h-5',
	lg: 'h-6 text-sm',
} as const;

export function ComboboxChip({ className, size = 'md', ...props }: ComboboxChipProps) {
	return (
		<BaseCombobox.Chip
			data-slot="combobox-chip"
			render={
				<Badge
					variant="soft"
					color="neutral"
					className={cn(
						'min-w-0 max-w-full gap-0.5 px-0 py-0 pe-0.5 ps-1.5',
						chipSize[size],
						className,
					)}
				/>
			}
			{...props}
		/>
	);
}

export type ComboboxChipRemoveProps = Omit<
	ComponentProps<typeof BaseCombobox.ChipRemove>,
	'children'
> & {
	className?: string;
	children?: ReactNode;
};

export function ComboboxChipRemove({ className, children, ...props }: ComboboxChipRemoveProps) {
	return (
		<BaseCombobox.ChipRemove
			data-slot="combobox-chip-remove"
			className={cn(
				'flex size-3.5 shrink-0 cursor-pointer items-center justify-center rounded-xs text-current',
				'opacity-60 transition-opacity duration-(--duration-state)',
				'hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none',
				iconSlot,
				className,
			)}
			{...props}
		>
			{children ?? <X />}
		</BaseCombobox.ChipRemove>
	);
}
