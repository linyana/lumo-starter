import { ControlSpinner } from '@/components/ui/form/loading';
import { cn } from '@/lib/utils';
import { SegmentedIndicator, SegmentedItem, SegmentedRoot } from './parts';
import type { SegmentedProps } from './types';

export const Segmented = <Value extends string>({
	items,
	size = 'md',
	block = false,
	loading = false,
	onChange,
	className,
	classNames,
	...props
}: SegmentedProps<Value>) => (
	<SegmentedRoot<Value>
		size={size}
		block={block}
		onValueChange={onChange}
		className={cn(className, classNames?.root)}
		{...props}
		disabled={props.disabled === true || loading}
		data-loading={loading ? '' : undefined}
		aria-busy={loading || undefined}
	>
		<SegmentedIndicator className={classNames?.indicator} />
		{items.map((item) => (
			<SegmentedItem<Value>
				key={item.value}
				value={item.value}
				disabled={item.disabled}
				aria-label={item['aria-label']}
				className={cn(classNames?.item, item.className)}
			>
				{item.icon}
				{item.label !== undefined && <span className="min-w-0 truncate">{item.label}</span>}
			</SegmentedItem>
		))}
		{loading && <ControlSpinner className="ms-1 text-muted-foreground" />}
	</SegmentedRoot>
);
