export type SearchablePage = {
	path: string;
	label: string;
	section: string;
};

const normalize = (value: string) =>
	value
		.normalize('NFKC')
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, '');

const isExact = (page: SearchablePage, needle: string) =>
	needle !== '' && (normalize(page.label) === needle || normalize(page.path) === needle);

export const searchOf = <Page extends SearchablePage>({
	pages,
	query,
}: {
	pages: readonly Page[];
	query: string;
}): Page[] => {
	const words = query.trim().split(/\s+/).map(normalize).filter(Boolean);
	const needle = normalize(query);

	return pages
		.filter((page) => {
			const text = normalize(`${page.label} ${page.path} ${page.section}`);
			return words.every((word) => text.includes(word));
		})
		.sort((a, b) => Number(isExact(b, needle)) - Number(isExact(a, needle)));
};
