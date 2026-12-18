import { Slider as BaseSlider } from '@base-ui/react/slider';
import { useMemo, useRef, type ComponentProps } from 'react';
import { useFieldShake } from '@/components/ui/form/field/parts';
import { cn, mergeRefs } from '@/lib/utils';

export type SliderRootProps = Omit<ComponentProps<typeof BaseSlider.Root>, 'className'> & {
	className?: string;
};

export function SliderRoot({ className, ref, ...props }: SliderRootProps) {
	const root = useRef<HTMLElement>(null);
	useFieldShake(root);
	const setRoot = useMemo(() => mergeRefs({ refs: [root, ref] }), [ref]);

	return (
		<BaseSlider.Root
			ref={setRoot}
			data-slot="slider"
			className={cn('grid w-full grid-cols-2 grid-rows-[auto_1fr] gap-y-3', className)}
			{...props}
		/>
	);
}
