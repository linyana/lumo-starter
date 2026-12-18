import { Field as BaseField } from '@base-ui/react/field';
import { useFieldRootContext } from '@base-ui/react/internals/field-root-context';
import { useCallback, useRef, useState, type ComponentProps, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import { useFormVerdict } from '../context';

export type FieldErrorProps = Omit<ComponentProps<typeof BaseField.Error>, 'className'> & {
	className?: string;
};

export function FieldError({ match, className, style, children, ...props }: FieldErrorProps) {
	const { name } = useFieldRootContext(false);
	const fromForm = useFormVerdict(name) && (typeof match === 'string' || children !== undefined);

	const own = fromForm || children == null ? {} : { children };

	const line = useRef<HTMLDivElement>(null);
	const [height, setHeight] = useState<number>();
	const watcher = useRef<ResizeObserver | null>(null);

	const measure = useCallback((node: HTMLDivElement | null) => {
		watcher.current?.disconnect();
		watcher.current = null;
		if (node === null) return;

		const take = () => {
			const tall = Math.ceil(node.getBoundingClientRect().height);
			if (tall > 0) setHeight(tall);
		};

		take();
		watcher.current = new ResizeObserver(take);
		watcher.current.observe(node);
	}, []);

	const room =
		height === undefined ? undefined : ({ '--field-error-height': `${height}px` } as CSSProperties);

	const sized: FieldErrorProps['style'] =
		room === undefined
			? style
			: typeof style === 'function'
				? (state) => ({ ...style(state), ...room })
				: { ...style, ...room };

	return (
		<BaseField.Error
			ref={line}
			match={fromForm ? true : match}
			{...own}
			{...props}
			data-slot="field-error"
			style={sized}
			className={cn(
				'overflow-clip text-sm text-destructive',
				'max-h-(--field-error-height)',
				'transition-[max-height,opacity] duration-(--duration-state) ease-(--ease-overlay)',
				'data-starting-style:max-h-0 data-starting-style:opacity-0',
				'data-ending-style:max-h-0 data-ending-style:opacity-0',
				className,
			)}
			render={(elementProps) => {
				const { children: message, ...rest } = elementProps;

				return (
					<div {...rest}>
						<div ref={measure}>{message}</div>
					</div>
				);
			}}
		/>
	);
}
