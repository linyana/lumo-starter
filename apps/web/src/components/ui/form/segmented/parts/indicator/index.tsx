import { useCallback, useLayoutEffect, useRef, type ComponentProps } from 'react';
import { trackIndicator } from '@/lib/control';
import { cn } from '@/lib/utils';
import { useSegmented } from '../context';

export type SegmentedIndicatorProps = ComponentProps<'span'>;

export function SegmentedIndicator({ className, ...props }: SegmentedIndicatorProps) {
	const { value } = useSegmented();
	const indicator = useRef<HTMLSpanElement>(null);

	const place = useCallback(() => {
		const thumb = indicator.current;
		const root = thumb?.parentElement;
		if (thumb === null || thumb === undefined || root === null || root === undefined) return;

		const active = root.querySelector<HTMLElement>('[data-slot="segmented-item"][data-pressed]');
		if (active === null) {
			thumb.style.setProperty('--active-item-width', '0px');
			thumb.style.setProperty('--active-item-height', '0px');
			return;
		}

		thumb.style.setProperty('--active-item-left', `${active.offsetLeft}px`);
		thumb.style.setProperty('--active-item-top', `${active.offsetTop}px`);
		thumb.style.setProperty('--active-item-width', `${active.offsetWidth}px`);
		thumb.style.setProperty('--active-item-height', `${active.offsetHeight}px`);
	}, []);

	useLayoutEffect(() => {
		place();
	}, [place, value]);

	useLayoutEffect(() => {
		const thumb = indicator.current;
		const root = thumb?.parentElement;
		if (thumb === null || thumb === undefined || root === null || root === undefined) return;

		const observer = new ResizeObserver(place);
		observer.observe(root);
		return () => observer.disconnect();
	}, [place]);

	return (
		<span
			ref={indicator}
			data-slot="segmented-indicator"
			className={cn(
				'pointer-events-none absolute top-0 left-0 z-0',
				'h-(--active-item-height) w-(--active-item-width)',
				'translate-x-(--active-item-left) translate-y-(--active-item-top)',
				'transition-[translate,width,height]',
				'duration-(--duration-overlay) ease-(--ease-overlay)',
				trackIndicator,
				className,
			)}
			{...props}
		/>
	);
}
