import { cn } from '@/lib/utils';
import { ArrowUpRight } from 'lucide-react';
import type { ComponentType } from 'react';
import { Link } from 'react-router';
import type { Demo, DemoProps } from './registry';
import { elementId } from './scenarios';

// A tile's height is not a look: a demo that lays out a list or a panel needs the room before its
// own layout reads, and one that is a row of buttons would only be padding.
const rooms = {
	compact: 'h-40',
	regular: 'h-56',
	tall: 'h-72',
	// A demo that is a whole rail rather than a row or a panel: the list is cut at neither end.
	xtall: 'h-96',
} as const;

export type Room = keyof typeof rooms;

/**
 * How much room a page's demo needs in the overview. A page that has not said takes `regular`;
 * the ones that lay out a whole surface say `tall`, and a component whose only furniture is its
 * trigger stays `compact`.
 */
export const roomOf = (demo: Demo): Room => demo.overview ?? 'regular';

// Nothing is scaled to fit: a transform would hand `getBoundingClientRect` a size the demo never
// had, which is what Transition measures. A demo taller than the tile scrolls instead, so no part
// of it is out of reach.
const frame = 'flex h-full min-h-0 items-center justify-center overflow-auto p-5 pb-9';
const stack = 'flex w-full flex-wrap items-center justify-center gap-2';

/**
 * One tile: a live example of the page, with a pill over it that names the component and is the
 * way in. The demo under a link would swallow its own presses, so the pill is what the mouse goes
 * to and the tile itself is not a target — what is under the pointer answers it instead.
 */
export const Tile = ({ name, demo }: { name: string; demo: Demo }) => {
	const Specimen: ComponentType<{ props: DemoProps }> = ({ props }) => <demo.Stage props={props} />;

	return (
		<article
			data-slot="overview-card"
			id={elementId({ name, scenario: 0 })}
			className={cn(
				'group/tile relative mb-3 break-inside-avoid overflow-hidden rounded-xl border border-border-soft bg-card',
				rooms[roomOf(demo)],
			)}
		>
			<div className={frame}>
				<div className={stack}>
					<Specimen props={demo.props} />
				</div>
			</div>
			<div className="pointer-events-none absolute inset-e-3 top-3 flex items-center">
				<Link
					to={`/design/components/${name}`}
					aria-label={name}
					className={cn(
						'pointer-events-auto flex items-center gap-1 rounded-full border border-border-soft bg-background px-3 py-1 text-xs text-muted-foreground',
						// The pill drops into its corner out of the edge it belongs to, so the tile
						// answers the pointer with motion rather than with a change in its own fill.
						'-translate-y-1 scale-95 opacity-0',
						'transition-[color,opacity,translate,scale] duration-200 ease-out',
						'group-hover/tile:translate-y-0 group-hover/tile:scale-100 group-hover/tile:opacity-100',
						'focus-visible:translate-y-0 focus-visible:scale-100 focus-visible:opacity-100',
						'hover:text-foreground',
					)}
				>
					{name}
					<ArrowUpRight className="size-3.5" />
				</Link>
			</div>
		</article>
	);
};
