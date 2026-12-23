import { cn } from '@/lib/utils';
import {
	SliderControl,
	SliderRoot,
	SliderThumb,
	SliderTrack,
} from '@/components/ui/form/slider/parts';
import { checkerboard } from '../../checkerboard';

type ColorTrackProps = {
	label: string;
	value: number;
	max: number;
	valueText: string;
	color: string;
	gradient: string;
	checker?: boolean;
	disabled: boolean;
	onChange: (value: number) => void;
};

export function ColorTrack({
	label,
	value,
	max,
	valueText,
	color,
	gradient,
	checker,
	disabled,
	onChange,
}: ColorTrackProps) {
	return (
		<SliderRoot
			className="block"
			value={value}
			max={max}
			disabled={disabled}
			onValueChange={(next) => {
				if (typeof next === 'number') onChange(next);
			}}
		>
			<div aria-hidden="true" className="flex justify-between text-xs text-muted-foreground">
				<span>{label}</span>
				<span className="tabular-nums">{valueText}</span>
			</div>
			<SliderControl className="h-6">
				<SliderTrack className={cn('h-2.5 ring-1 ring-inset ring-border', checker && checkerboard)}>
					<span
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 rounded-full rtl:-scale-x-100"
						style={{ backgroundImage: gradient }}
					/>
					<SliderThumb
						getAriaLabel={() => label}
						getAriaValueText={() => valueText}
						style={{ backgroundColor: color }}
						className="border-2 border-white shadow-[0_0_0_1px_#0006] outline-ring has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 motion-reduce:transition-none"
					/>
				</SliderTrack>
			</SliderControl>
		</SliderRoot>
	);
}
