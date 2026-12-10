import type { ComponentProps } from 'react';
import { tv, type VariantProps } from 'tailwind-variants';
import { cn } from '@/lib/utils';

export const listRowVariants = tv({
	base: [
		'flex w-full min-w-0 flex-col gap-1 text-start',
		'px-(--row-px) py-(--row-py)',
		'transition-colors duration-(--duration-state)',
	],
	variants: {
		interactive: {
			true: 'cursor-pointer',
			false: '',
		},
		hoverable: {
			true: 'hover:bg-row-hover',
			false: '',
		},
		selected: {
			true: 'bg-row-selected hover:bg-row-selected-hover',
			false: '',
		},
		last: {
			true: '',
			false: 'border-b border-border/50',
		},
	},
	defaultVariants: {
		interactive: false,
		hoverable: true,
		selected: false,
		last: false,
	},
});

type RowLook = VariantProps<typeof listRowVariants> & {
	className?: string;
};

export type ListRowProps = Omit<ComponentProps<'div'>, 'className'> & RowLook;

export function ListRow({ selected, hoverable, last, className, ...props }: ListRowProps) {
	return (
		<div
			data-slot="list-row"
			data-selected={selected === true ? '' : undefined}
			className={cn(listRowVariants({ interactive: false, hoverable, selected, last }), className)}
			{...props}
		/>
	);
}

export type ListRowButtonProps = Omit<ComponentProps<'button'>, 'className'> & RowLook;

export function ListRowButton({
	selected,
	hoverable,
	last,
	className,
	...props
}: ListRowButtonProps) {
	return (
		<button
			type="button"
			data-slot="list-row"
			data-selected={selected === true ? '' : undefined}
			aria-current={selected === true ? 'true' : undefined}
			className={cn(listRowVariants({ interactive: true, hoverable, selected, last }), className)}
			{...props}
		/>
	);
}

export const listItemVariants = tv({
	base: 'flex w-full min-w-0 flex-col text-start',
	variants: {
		interactive: {
			true: 'cursor-pointer',
			false: '',
		},
	},
	defaultVariants: {
		interactive: false,
	},
});

/** The bare slot: the page's own card is the surface, the list only places it. */
export function ListItem({ selected, className, ...props }: ListItemProps) {
	return (
		<div
			data-slot="list-item"
			data-selected={selected === true ? '' : undefined}
			className={cn(listItemVariants({ interactive: false }), className)}
			{...props}
		/>
	);
}

export function ListItemButton({ selected, className, ...props }: ListItemButtonProps) {
	return (
		<button
			type="button"
			data-slot="list-item"
			data-selected={selected === true ? '' : undefined}
			aria-current={selected === true ? 'true' : undefined}
			className={cn(listItemVariants({ interactive: true }), className)}
			{...props}
		/>
	);
}

type ItemLook = { selected?: boolean; className?: string };

export type ListItemProps = Omit<ComponentProps<'div'>, 'className'> & ItemLook;

export type ListItemButtonProps = Omit<ComponentProps<'button'>, 'className'> & ItemLook;
