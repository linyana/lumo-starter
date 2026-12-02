export type Control = {
	/** What the reader calls the prop, when the prop name alone would not say it. */
	label?: string;
	kind?: 'flag' | 'choice' | 'text' | 'number';
	options?: readonly string[];
	hint: string;
};
