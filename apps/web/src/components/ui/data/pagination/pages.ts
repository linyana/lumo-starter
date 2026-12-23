// A run this short still fits the narrowest phone, so width never costs it a page.
const SHORT_RUN = 7;

export const JUMP_STEP = 5;

export type PageSlot = {
	key: string;
	value?: number;
	direction?: 'prev' | 'next';
	/** A narrow row drops this slot and keeps only the pages around the current one. */
	compact?: boolean;
};

export function pageList({
	page,
	count,
	siblings,
}: {
	page: number;
	count: number;
	siblings: number;
}): PageSlot[] {
	const near = siblings + 1;
	const nearEdge = (value: number) => value <= near || value > count - near;
	const shown = (value: number) => nearEdge(value) || Math.abs(value - page) <= siblings;
	const away = (value: number) => count > SHORT_RUN && Math.abs(value - page) > siblings;

	const pages: PageSlot[] = [];
	let previous = 0;

	for (const value of Array.from({ length: count }, (_, index) => index + 1).filter(shown)) {
		const hidden = value - previous - 1;

		if (hidden === 1) {
			pages.push({
				key: `page-${previous + 1}`,
				value: previous + 1,
				compact: away(previous + 1),
			});
		} else if (hidden > 1) {
			// A gap keeps its place at every width: it is the only way across the pages a narrow row drops.
			pages.push({ key: `gap-${previous + 1}`, direction: value < page ? 'prev' : 'next' });
		}

		pages.push({ key: `page-${value}`, value, compact: away(value) });
		previous = value;
	}

	return pages;
}
