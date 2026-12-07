import { cn } from '@/lib/utils';
import { TabsIndicator, TabsList, TabsPanel, TabsRoot, TabsTab } from './parts';
import type { TabsProps } from './types';

export const Tabs = ({
	items,
	value,
	defaultValue,
	onChange,
	ariaLabel,
	keepMounted,
	variant = 'rounded',
	size = 'md',
	className,
	classNames,
}: TabsProps) => (
	<TabsRoot
		value={value}
		defaultValue={defaultValue ?? items[0]?.value}
		onValueChange={(next) => {
			if (typeof next === 'string') onChange?.(next);
		}}
		variant={variant}
		size={size}
		className={cn(className, classNames?.root)}
	>
		<TabsList aria-label={ariaLabel} className={classNames?.list}>
			<TabsIndicator className={classNames?.indicator} />
			{items.map((item) => (
				<TabsTab
					key={item.value}
					value={item.value}
					disabled={item.disabled}
					className={classNames?.tab}
				>
					{item.icon}
					{item.label}
				</TabsTab>
			))}
		</TabsList>
		{items.map((item) => (
			<TabsPanel
				key={item.value}
				value={item.value}
				keepMounted={keepMounted}
				className={classNames?.panel}
			>
				{item.content}
			</TabsPanel>
		))}
	</TabsRoot>
);
