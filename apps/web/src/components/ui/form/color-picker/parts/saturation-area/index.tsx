import { useRef, type PointerEvent } from 'react';
import { cn } from '@/lib/utils';
import type { Hsva } from '../../color';

type SaturationAreaProps = {
	color: Hsva;
	disabled: boolean;
	onChange: (color: Hsva) => void;
};

const fraction = (value: number) => Math.max(0, Math.min(1, value));

export function SaturationArea({ color, disabled, onChange }: SaturationAreaProps) {
	const saturationInput = useRef<HTMLInputElement>(null);

	function selectPoint(event: PointerEvent<HTMLDivElement>) {
		const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
		if (width === 0 || height === 0) return;
		onChange({
			...color,
			s: fraction((event.clientX - left) / width),
			v: 1 - fraction((event.clientY - top) / height),
		});
	}

	return (
		<div
			role="group"
			aria-label="Saturation and brightness"
			className={cn(
				'relative h-32 rounded-md outline-ring sm:h-36',
				'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2',
				disabled ? 'cursor-not-allowed' : 'cursor-crosshair touch-none',
			)}
			style={{
				backgroundColor: `hsl(${color.h} 100% 50%)`,
				backgroundImage:
					'linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)',
			}}
			onPointerDown={(event) => {
				if (disabled || event.button !== 0 || !event.isPrimary) return;
				event.preventDefault();
				event.currentTarget.setPointerCapture(event.pointerId);
				saturationInput.current?.focus({ preventScroll: true });
				selectPoint(event);
			}}
			onPointerMove={(event) => {
				if (!disabled && event.currentTarget.hasPointerCapture(event.pointerId)) selectPoint(event);
			}}
		>
			{(['s', 'v'] as const).map((channel) => {
				const percent = Math.round(color[channel] * 100);
				return (
					<input
						key={channel}
						ref={channel === 's' ? saturationInput : undefined}
						type="range"
						className="pointer-events-none sr-only"
						aria-label={channel === 's' ? 'Saturation' : 'Brightness'}
						aria-valuetext={`${percent}%`}
						disabled={disabled}
						min={0}
						max={100}
						value={percent}
						onChange={(event) =>
							onChange({ ...color, [channel]: event.currentTarget.valueAsNumber / 100 })
						}
					/>
				);
			})}
			<span
				aria-hidden="true"
				className="pointer-events-none absolute size-4 -translate-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_#0006]"
				style={{ left: `${color.s * 100}%`, top: `${(1 - color.v) * 100}%` }}
			/>
		</div>
	);
}
