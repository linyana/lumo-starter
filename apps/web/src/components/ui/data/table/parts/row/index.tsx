import type { ComponentProps, CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import { tableRowVariants } from '../cell/style';

export type TableRowProps = ComponentProps<'tr'> & {
	depth?: number;
};

export function TableRow({ depth, className, style, ...props }: TableRowProps) {
	return (
		<tr
			data-slot="table-row"
			data-depth={depth}
			style={depth === undefined ? style : ({ '--table-depth': depth, ...style } as CSSProperties)}
			className={cn(tableRowVariants(), className)}
			{...props}
		/>
	);
}
