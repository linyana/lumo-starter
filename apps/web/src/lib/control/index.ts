import { cn } from '@/lib/utils';
import type { Size } from './axes';

export * from './axes';
export * from './color';
export * from './track';

export const controlHeight = {
	xs: 'h-(--control-h-xs)',
	sm: 'h-(--control-h-sm)',
	md: 'h-(--control-h-md)',
	lg: 'h-(--control-h-lg)',
} as const satisfies Partial<Record<Size, string>>;

export const controlMinHeight = {
	xs: 'min-h-(--control-h-xs)',
	sm: 'min-h-(--control-h-sm)',
	md: 'min-h-(--control-h-md)',
	lg: 'min-h-(--control-h-lg)',
} as const satisfies Partial<Record<Size, string>>;

export const controlBox = {
	xs: 'size-(--control-h-xs)',
	sm: 'size-(--control-h-sm)',
	md: 'size-(--control-h-md)',
	lg: 'size-(--control-h-lg)',
} as const satisfies Partial<Record<Size, string>>;

export const stateLayer = cn(
	'after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit]',
	'after:bg-current after:opacity-0 after:transition-opacity',
	'after:duration-(--duration-state)',
	'hover:not-data-disabled:after:opacity-(--state-layer-hover-opacity)',
	'active:not-data-disabled:after:opacity-(--state-layer-pressed-opacity)',
);

export const pressable = cn(
	'pressed:translate-y-(--press-offset)',
	'pressed:scale-(--press-scale)',
	'pressed:duration-(--duration-press)',
	'pressed:ease-in-out',
);

export const iconSlot = '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-[1em]';

export const fieldPadding = {
	sm: 'px-2.5',
	md: 'px-3',
	lg: 'px-3.5',
} as const satisfies Partial<Record<Size, string>>;

export const fieldText = {
	xs: 'text-xs',
	sm: 'text-sm',
	md: 'text-sm',
	lg: 'text-base',
} as const satisfies Partial<Record<Size, string>>;

export const clearButton = cn(
	'relative flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-sm',
	'text-muted-foreground transition-colors duration-(--duration-state)',
	'active:text-foreground',
	'disabled:pointer-events-none disabled:opacity-50',
	'data-disabled:pointer-events-none data-disabled:opacity-50',
	iconSlot,
	stateLayer,
);

export const shellRing = cn(
	'focus-visible:border-transparent focus-visible:ring-3 focus-visible:ring-(--shell-focus) focus-visible:outline-none',
	'data-popup-open:border-transparent data-popup-open:ring-3 data-popup-open:ring-(--shell-focus)',
	'data-pressed:border-transparent data-pressed:ring-3 data-pressed:ring-(--shell-focus)',
);

/** For a shell that holds its focusable control inside it, so the ring lands on the shell. */
export const shellWithin = cn(
	'has-[:focus-visible]:border-transparent has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-(--shell-focus)',
	'has-data-popup-open:border-transparent has-data-popup-open:ring-3 has-data-popup-open:ring-(--shell-focus)',
);

export const shellFocus = cn(
	'[--shell-focus:var(--input)]',
	shellRing,
	'failed:border-destructive',
	'failed:focus-visible:border-transparent',
	'failed:data-popup-open:border-transparent',
	'failed:data-pressed:border-transparent',
	'failed:[--shell-hover:var(--destructive-soft)]',
	'failed:[--shell-focus:var(--destructive-soft)]',
);

export const shellEdge = cn(
	'[--shell-hover:var(--input-strong)]',
	'hover:not-focus-visible:not-data-popup-open:not-data-pressed:not-disabled:not-data-disabled:border-(--shell-hover)',
	shellFocus,
);

export const fieldShell = cn(
	'w-full min-w-0 rounded-md border border-input bg-background text-foreground',
	'dark:border-border dark:bg-card',
	'placeholder:text-muted-foreground',
	'transition-[color,background-color,border-color,box-shadow] duration-(--duration-state)',
	shellEdge,
	'disabled:cursor-not-allowed disabled:opacity-50',
	'data-disabled:cursor-not-allowed data-disabled:opacity-50',
	'data-loading:cursor-progress',
	'data-loading:disabled:opacity-100 data-loading:data-disabled:opacity-100',
);

export const toggleBox = cn(
	'inline-flex size-4 shrink-0 cursor-pointer items-center justify-center align-middle',
	'border border-input bg-background',
	'transition-[color,background-color,border-color,box-shadow] duration-(--duration-state)',
	shellEdge,
	'data-checked:border-primary',
	'data-checked:focus-visible:border-transparent',
	'data-disabled:cursor-not-allowed data-disabled:opacity-50',
	'data-loading:cursor-progress',
	'data-loading:data-disabled:opacity-100',
);

export const toggleMark = cn(
	'transition-[scale,opacity] duration-(--duration-state) ease-(--ease-spring)',
	'data-starting-style:opacity-0 data-ending-style:opacity-0',
);

export const caret = cn(
	'size-[1em] shrink-0',
	'transition-transform duration-(--duration-state) ease-(--ease-overlay)',
	'group-data-panel-open:rotate-90',
);

export const row = cn(
	'flex py-2 pl-4 text-sm leading-4 outline-none select-none',
	'data-disabled:cursor-not-allowed data-disabled:opacity-50',
	'relative z-0',
	"before:absolute before:inset-x-1 before:inset-y-px before:z-[-1] before:rounded-md before:content-['']",
	'before:bg-current before:opacity-0',
	'data-highlighted:text-accent-foreground',
	'data-highlighted:before:opacity-(--state-layer-hover-opacity)',
	'data-selected:before:opacity-(--state-layer-hover-opacity)',
	'data-selected:data-highlighted:before:opacity-(--state-layer-selected-hover-opacity)',
);

export const rowDestructive = 'text-destructive data-highlighted:text-destructive';

export type RowVariant = 'default' | 'destructive';

export const rowGroupLabel = 'px-4 py-2 text-sm leading-4 text-muted-foreground select-none';

export const rowSeparator = 'mx-1 my-1 h-px bg-border';
