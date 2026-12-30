import { Toggle as BaseToggle, type ToggleProps as BaseToggleProps } from '@base-ui/react/toggle';
import { tv, type VariantProps } from 'tailwind-variants';
import { iconSlot, trackItem } from '@/lib/control';
import { cn } from '@/lib/utils';
import { useSegmented } from '../context';

const segmentedItemVariants = tv({
	base: [
		'relative z-1 flex cursor-pointer items-center justify-center gap-1.5',
		'font-medium whitespace-nowrap select-none',
		'text-muted-foreground transition-[color,translate] duration-(--duration-state)',
		'pressed:translate-y-(--press-offset)',
		'hover:text-foreground data-pressed:text-foreground',
		'data-disabled:pointer-events-none data-disabled:opacity-50',
		trackItem,
		iconSlot,
	],
	variants: {
		size: {
			sm: 'h-7 px-2.5 text-xs',
			md: 'h-8 px-3 text-sm',
			lg: 'h-9 px-4 text-sm',
		},
	},
	defaultVariants: {
		size: 'md',
	},
});

export type SegmentedItemProps<Value extends string = string> = Omit<
	BaseToggleProps<Value>,
	'className'
> &
	VariantProps<typeof segmentedItemVariants> & {
		className?: string;
	};

export function SegmentedItem<Value extends string>({
	className,
	size,
	...props
}: SegmentedItemProps<Value>) {
	const context = useSegmented();
	const resolvedSize = size ?? context.size;

	return (
		<BaseToggle
			data-slot="segmented-item"
			data-size={resolvedSize}
			className={cn(
				segmentedItemVariants({ size: resolvedSize }),
				context.block && 'min-w-0 flex-1 basis-0',
				className,
			)}
			{...props}
		/>
	);
}
