import { Button as BaseButton } from '@base-ui/react/button';
import { useRender } from '@base-ui/react/use-render';
import type { ComponentProps, MouseEvent, MouseEventHandler, ReactNode } from 'react';
import type { VariantProps } from 'tailwind-variants';
import {
	TooltipPopup,
	TooltipPortal,
	TooltipPositioner,
	TooltipRoot,
	TooltipTrigger,
} from '@/components/ui/overlay/tooltip/parts';
import { cn } from '@/lib/utils';
import { useNav } from '../context';
import { navButtonVariants } from './style';

export type NavButtonProps = Omit<
	ComponentProps<typeof BaseButton>,
	'className' | 'render' | 'onClick'
> &
	Pick<ComponentProps<'a'>, 'target' | 'rel' | 'download'> &
	VariantProps<typeof navButtonVariants> & {
		className?: string;
		icon?: ReactNode;
		label?: string;
		isActive?: boolean;
		tooltip?: ReactNode;
		tooltipSide?: 'top' | 'right' | 'bottom' | 'left';
		href?: string;
		render?: useRender.ComponentProps<'a'>['render'];
		onClick?: MouseEventHandler<HTMLElement>;
	};

export function NavButton({
	className,
	variant = 'default',
	size = 'md',
	icon,
	label,
	isActive = false,
	tooltip,
	tooltipSide = 'right',
	href,
	render,
	disabled = false,
	focusableWhenDisabled,
	nativeButton,
	type,
	tabIndex,
	onClick,
	children,
	...props
}: NavButtonProps) {
	const { compact } = useNav();
	const initial = label?.trim().charAt(0) ?? '';
	const isLink = href !== undefined || render !== undefined;

	const shared = {
		'data-slot': 'nav-button',
		'data-active': isActive || undefined,
		'data-size': size,
		className: cn(navButtonVariants({ variant, size }), className),
		children: (
			<>
				{icon}
				{label !== undefined && (
					<span data-slot="nav-button-label" className="truncate group-data-compact:w-0">
						{label}
					</span>
				)}
				{icon === undefined && initial !== '' && (
					<span
						data-slot="nav-button-initial"
						aria-hidden="true"
						className="hidden group-data-compact:block"
					>
						{initial}
					</span>
				)}
				{children}
			</>
		),
	};

	const anchor = useRender({
		render,
		enabled: isLink,
		defaultTagName: 'a',
		props: {
			...props,
			...shared,
			href,
			'aria-current': render === undefined && isActive ? 'page' : undefined,
			'data-disabled': disabled || undefined,
			'aria-disabled': disabled || undefined,
			tabIndex: disabled ? -1 : tabIndex,
			onClick: disabled
				? (event: MouseEvent<HTMLAnchorElement>) => event.preventDefault()
				: onClick,
		},
	});

	const element =
		isLink && anchor !== null ? (
			anchor
		) : (
			<BaseButton
				{...props}
				{...shared}
				disabled={disabled}
				focusableWhenDisabled={focusableWhenDisabled}
				nativeButton={nativeButton}
				type={type ?? 'button'}
				tabIndex={tabIndex}
				onClick={onClick}
			/>
		);

	const hint = tooltip ?? label;
	if (hint === undefined || hint === false || !compact) return element;

	return (
		<TooltipRoot>
			<TooltipTrigger render={element} />
			<TooltipPortal>
				<TooltipPositioner side={tooltipSide} align="center">
					<TooltipPopup>{hint}</TooltipPopup>
				</TooltipPositioner>
			</TooltipPortal>
		</TooltipRoot>
	);
}
