import { createContext, useContext } from 'react';

export type SegmentedSize = 'sm' | 'md' | 'lg';

export type SegmentedContextValue = {
	size: SegmentedSize;
	value?: string;
};

export const SegmentedContext = createContext<SegmentedContextValue>({
	size: 'md',
});

export function useSegmented() {
	return useContext(SegmentedContext);
}
