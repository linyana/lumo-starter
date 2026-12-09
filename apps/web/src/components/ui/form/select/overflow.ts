export type TagOverflow<Value> = { shown: Value[]; omitted: Value[] };

export const tagOverflow = <Value>({
	values,
	max,
}: {
	values: readonly Value[];
	max?: number;
}): TagOverflow<Value> => {
	if (max === undefined || max >= values.length) return { shown: [...values], omitted: [] };

	const keep = Math.max(max, 0);

	return { shown: values.slice(0, keep), omitted: values.slice(keep) };
};
