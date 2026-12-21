import { createContext, useContext, useLayoutEffect, useRef, type ReactNode } from 'react';

export type LayoutHeaderContent = {
	/** Hides the header bar outright, breadcrumb and actions included. */
	hidden?: boolean;
	/** Replaces the route-derived breadcrumb; pass `null` to hide it. */
	breadcrumb?: ReactNode;
	title?: ReactNode;
	description?: ReactNode;
	/** Arbitrary content rendered between the heading and the actions. */
	children?: ReactNode;
	actions?: ReactNode;
};

type PublishHeader = (content: LayoutHeaderContent | null) => void;

export const LayoutHeaderContext = createContext<PublishHeader | null>(null);

/**
 * Declares what the shell header shows for the page that calls it. The content is published on
 * every render so async values (a count, a disabled action) stay in step; unmounting clears it.
 */
export const useLayoutHeader = (content: LayoutHeaderContent): void => {
	const publish = useContext(LayoutHeaderContext);
	const latest = useRef(content);
	latest.current = content;

	useLayoutEffect(() => {
		if (publish === null) return;
		publish(latest.current);
	});

	useLayoutEffect(() => {
		if (publish === null) return;
		return () => publish(null);
	}, [publish]);
};
