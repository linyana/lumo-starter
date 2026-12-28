import { PROVIDER_PRESETS } from '@lumo/shared';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const PNG_ICONS = new Set(['aigocode', 'typesafe']);

const KNOWN = new Set<string>(PROVIDER_PRESETS.map((preset) => preset.icon));

const GENERIC_PATH = 'M8 2.2 13.2 5.1v5.8L8 13.8 2.8 10.9V5.1Z M8 8v5.8 M2.8 5.1 8 8l5.2-2.9';

export type BrandIconProps = ComponentProps<'span'> & {
	name: string;
};

export function BrandIcon({ name, className, ...props }: BrandIconProps) {
	const root = cn('inline-flex size-4 shrink-0 items-center justify-center', className);

	if (!KNOWN.has(name)) {
		return (
			<span aria-hidden="true" className={cn(root, 'text-muted-foreground')} {...props}>
				<svg
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					strokeWidth={1.4}
					strokeLinejoin="round"
					className="size-full"
				>
					<path d={GENERIC_PATH} />
				</svg>
			</span>
		);
	}

	const src = `/icons/${name}.${PNG_ICONS.has(name) ? 'png' : 'svg'}`;

	// colour logos keep their own colours, mono ones take the text colour
	if (name.endsWith('-color') || PNG_ICONS.has(name)) {
		return (
			<span aria-hidden="true" className={root} {...props}>
				<img src={src} alt="" draggable={false} className="size-full object-contain" />
			</span>
		);
	}

	return (
		<span aria-hidden="true" className={root} {...props}>
			<span
				className="size-full bg-current"
				style={{
					WebkitMaskImage: `url(${src})`,
					WebkitMaskRepeat: 'no-repeat',
					WebkitMaskPosition: 'center',
					WebkitMaskSize: 'contain',
					maskImage: `url(${src})`,
					maskRepeat: 'no-repeat',
					maskPosition: 'center',
					maskSize: 'contain',
				}}
			/>
		</span>
	);
}
