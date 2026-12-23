import type { ComponentProps } from 'react';
import { usePagination } from '../context';
import { heldBy, itemOf } from '../item';

export type ItemProps = Omit<ComponentProps<'button'>, 'type'> & {
	className?: string;
};

export type PaginationPageProps = ItemProps & { value: number };

export function PaginationPage({ value, className, children, ...props }: PaginationPageProps) {
	const state = usePagination('PaginationPage');
	const active = state.page === value;
	const held = heldBy({ state });

	return (
		<button
			type="button"
			data-slot="pagination-page"
			data-size={state.size}
			data-active={active ? '' : undefined}
			data-disabled={held ? '' : undefined}
			aria-current={active ? 'page' : undefined}
			aria-label={`${state.locale.page} ${value}`}
			disabled={held}
			onClick={() => state.go(value)}
			className={itemOf({ size: state.size, className })}
			{...props}
		>
			{children ?? value}
		</button>
	);
}
