import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import type { AnchorHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type BreadcrumbLinkState = {
	active: boolean;
	disabled: boolean;
};

export type BreadcrumbLinkProps = useRender.ComponentProps<'a', BreadcrumbLinkState> & {
	active?: boolean;
	disabled?: boolean;
};

const focusable = ({ active, disabled }: { active: boolean; disabled: boolean }) => {
	if (active && !disabled) return {};
	if (disabled) return { tabIndex: -1, 'aria-disabled': true } as const;
	return { tabIndex: 0 } as const;
};

export const BreadcrumbLink = ({
	className,
	active = false,
	disabled = false,
	render,
	...props
}: BreadcrumbLinkProps) =>
	useRender({
		defaultTagName: active ? 'span' : 'a',
		render,
		state: { active, disabled },
		props: mergeProps<'a'>(
			{
				'data-slot': 'breadcrumb-link',
				'data-active': active || undefined,
				'data-disabled': disabled || undefined,
				'aria-current': active ? 'page' : undefined,
				...focusable({ active, disabled }),
				className: cn(
					'inline-flex items-center gap-1.5',
					'transition-[color,translate,scale] ease-(--ease-spring) duration-(--duration-state)',
					'motion-reduce:transition-none',
					active
						? 'pointer-events-none text-foreground'
						: 'hover:text-foreground/80 pressed:translate-y-(--press-offset) pressed:scale-(--press-scale) pressed:duration-(--duration-press) pressed:ease-in-out',
					disabled && 'pointer-events-none opacity-50',
					className,
				),
			} as unknown as AnchorHTMLAttributes<HTMLAnchorElement>,
			props,
		),
	});
