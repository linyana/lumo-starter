import { useState } from 'react';
import { cn } from '@/lib/utils';
import { TabsIndicator, TabsList, TabsPanel, TabsPanels, TabsRoot, TabsTab } from './parts';
import type { TabsProps } from './types';

export const Tabs = ({
	items,
	value,
	defaultValue,
	onChange,
	ariaLabel,
	variant = 'rounded',
	size = 'md',
	slide = true,
	className,
	classNames,
}: TabsProps) => {
	const [picked, setPicked] = useState(defaultValue ?? items[0]?.value ?? '');
	const active = value ?? picked;

	return (
		<TabsRoot
			value={value}
			defaultValue={defaultValue ?? items[0]?.value}
			onValueChange={(next) => {
				if (typeof next !== 'string') return;
				setPicked(next);
				onChange?.(next);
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
			{slide ? (
				<TabsPanels>
					{items.map((item) => (
						<TabsPanel key={item.value} value={item.value} className={classNames?.panel}>
							{item.content}
						</TabsPanel>
					))}
				</TabsPanels>
			) : (
				<TabsPanel value={active} className={classNames?.panel}>
					{items.find((item) => item.value === active)?.content}
				</TabsPanel>
			)}
		</TabsRoot>
	);
};
