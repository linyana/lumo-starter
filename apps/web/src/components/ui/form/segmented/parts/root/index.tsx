import { ToggleGroup as BaseToggleGroup, type ToggleGroupProps } from '@base-ui/react/toggle-group';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useFieldShake } from '@/components/ui/form/field/parts';
import { track } from '@/lib/control';
import { cn, mergeRefs } from '@/lib/utils';
import { SegmentedContext, type SegmentedContextValue, type SegmentedSize } from '../context';

export type SegmentedRootProps<Value extends string = string> = Omit<
	ToggleGroupProps<Value>,
	'className' | 'multiple' | 'value' | 'defaultValue' | 'onValueChange'
> & {
	className?: string;
	size?: SegmentedSize;
	block?: boolean;
	value?: Value;
	defaultValue?: Value;
	onValueChange?: (value: Value) => void;
};

export function SegmentedRoot<Value extends string>({
	className,
	size = 'md',
	block = false,
	value,
	defaultValue,
	onValueChange,
	ref,
	...props
}: SegmentedRootProps<Value>) {
	const [held, setHeld] = useState<Value | undefined>(defaultValue);
	const chosen = value === undefined ? held : value;

	const select = useCallback(
		(next: Value[]) => {
			const picked = next[0];
			if (picked === undefined || picked === chosen) return;
			if (value === undefined) setHeld(() => picked);
			onValueChange?.(picked);
		},
		[chosen, onValueChange, value],
	);

	const context = useMemo<SegmentedContextValue>(
		() => ({ size, value: chosen, block }),
		[size, chosen, block],
	);

	const root = useRef<HTMLElement>(null);
	useFieldShake(root);
	const setRoot = useMemo(() => mergeRefs({ refs: [root, ref] }), [ref]);

	return (
		<SegmentedContext.Provider value={context}>
			<BaseToggleGroup
				ref={setRoot}
				data-slot="segmented"
				data-size={size}
				data-block={block ? '' : undefined}
				value={chosen === undefined ? [] : [chosen]}
				onValueChange={select}
				multiple={false}
				className={cn(
					'relative flex items-center',
					block ? 'w-full' : 'w-fit',
					'data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
					track,
					className,
				)}
				{...props}
			/>
		</SegmentedContext.Provider>
	);
}
