import { useState } from 'react';

type ListCache<TItem> = {
	items: TItem[];
	replaceItem: (args: { match: (item: TItem) => boolean; item: TItem }) => void;
};

export const useListSelection = <TItem extends { id: string }>({
	list,
}: {
	list: ListCache<TItem>;
}) => {
	const [selected, setSelected] = useState<TItem | null>(null);
	const item =
		selected === null ? null : (list.items.find((one) => one.id === selected.id) ?? selected);

	const select = (next: TItem): void => {
		if (selected?.id === next.id) return;
		setSelected(next);
	};

	const clear = (): void => {
		setSelected(null);
	};

	const save = (saved: TItem): void => {
		list.replaceItem({ match: (one) => one.id === saved.id, item: saved });
	};

	return { item, select, clear, save };
};
