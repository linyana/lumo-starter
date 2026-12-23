import { iconSlot } from '@/lib/control';
import { cn } from '@/lib/utils';

export const scrollArrowClass = cn(
	'relative flex h-5 w-full shrink-0 cursor-default items-center justify-center',
	'bg-popover text-muted-foreground',
	"before:absolute before:inset-0 before:content-['']",
	iconSlot,
);
