import type { DemoProps } from './registry';

export type Control = {
	/** What the reader calls the prop, when the prop name alone would not say it. */
	label?: string;
	kind?: 'flag' | 'choice' | 'text' | 'number';
	options?: readonly string[];
	/** The picker's word for "the prop is not sent at all", offered ahead of `options`. */
	unset?: string;
	hint: string;
	/** The prop is offered only while the specimen is in a shape that reads it. */
	when?: (props: DemoProps) => boolean;
};
