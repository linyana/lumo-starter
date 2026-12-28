/** Column codecs brand strings with their storage type; mappers and wire types read plain values. */
type PlainValue<V> = V extends string
	? string
	: V extends Date | boolean | number | bigint | null | undefined
		? V
		: V extends readonly (infer Element)[]
			? readonly PlainValue<Element>[]
			: V extends object
				? { [K in keyof V]: PlainValue<V[K]> }
				: V;

export type Plain<T> = PlainValue<T>;
