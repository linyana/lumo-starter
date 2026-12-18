import { Select as BaseSelect } from '@base-ui/react/select';
import { useMemo, useRef, type ComponentProps } from 'react';
import { tv, type VariantProps } from 'tailwind-variants';
import { useFieldShake } from '@/components/ui/form/field/parts';
import { controlHeight, fieldPadding, fieldShell, fieldText, iconSlot } from '@/lib/control';
import { cn, mergeRefs } from '@/lib/utils';

export const selectTriggerVariants = tv({
	base: [
		fieldShell,
		'group relative flex cursor-pointer items-center justify-between gap-2 text-left select-none',
		'data-readonly:bg-muted data-readonly:cursor-default',
		iconSlot,
	],
	variants: {
		size: {
			sm: `${controlHeight.sm} ${fieldPadding.sm} ${fieldText.sm}`,
			md: `${controlHeight.md} ${fieldPadding.md} ${fieldText.md}`,
			lg: `${controlHeight.lg} ${fieldPadding.lg} ${fieldText.lg}`,
		},
	},
	defaultVariants: {
		size: 'md',
	},
});

export type SelectTriggerProps = Omit<ComponentProps<typeof BaseSelect.Trigger>, 'className'> &
	VariantProps<typeof selectTriggerVariants> & {
		className?: string;
	};

export function SelectTrigger({ className, size = 'md', ref, ...props }: SelectTriggerProps) {
	const root = useRef<HTMLButtonElement>(null);
	useFieldShake(root);
	const setRoot = useMemo(() => mergeRefs({ refs: [root, ref] }), [ref]);

	return (
		<BaseSelect.Trigger
			ref={setRoot}
			data-slot="select-trigger"
			data-size={size}
			className={cn(selectTriggerVariants({ size }), className)}
			{...props}
		/>
	);
}
